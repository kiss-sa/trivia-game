package api

import (
	"crypto/rand"
	"fmt"
)

type BoardStore interface {
	GetAll() ([]*Board, error)
	GetByID(id string) (*Board, error)
	GetQuestion(boardID, questionID string) (*Question, error)
	AnswerQuestion(boardID, questionID string) error
	GetTeams() ([]*Team, error)
	AddTeam(name string) (*Team, error)
	RemoveTeam(id string) error
	GetCurrentTurn() (*Team, error)
	NextTurn() (*Team, error)
	AddPoints(teamID string, points int) (*Team, error)
	GetSmartTenRounds() ([]*SmartTenRound, error)
	AnswerSmartTen(roundID, variantID, teamID string, correct bool) (*SmartTenRound, error)
}

// smartTenPoints is what a correct smart ten answer is worth.
const smartTenPoints = 100

type MemoryBoardStore struct {
	boards           map[string]*Board
	boardOrder       []string // board IDs in the order they were loaded
	smartTen         []*SmartTenRound
	teams            []*Team
	currentTeamIndex int
}

func NewMemoryBoardStore(boards []*Board, smartTen []*SmartTenRound) *MemoryBoardStore {
	m := &MemoryBoardStore{boards: make(map[string]*Board), smartTen: smartTen, teams: make([]*Team, 0)}
	for _, b := range boards {
		if _, exists := m.boards[b.ID]; !exists {
			m.boardOrder = append(m.boardOrder, b.ID)
		}
		m.boards[b.ID] = b
	}
	return m
}

func (s *MemoryBoardStore) GetAll() ([]*Board, error) {
	result := make([]*Board, 0, len(s.boardOrder))
	for _, id := range s.boardOrder {
		result = append(result, s.boards[id])
	}
	return result, nil
}

func (s *MemoryBoardStore) GetByID(id string) (*Board, error) {
	b, ok := s.boards[id]
	if !ok {
		return nil, fmt.Errorf("board %q not found", id)
	}
	return b, nil
}

func (s *MemoryBoardStore) GetQuestion(boardID, questionID string) (*Question, error) {
	board, err := s.GetByID(boardID)
	if err != nil {
		return nil, err
	}
	for _, cat := range board.Categories {
		for _, q := range cat.Questions {
			if q.ID == questionID {
				return q, nil
			}
		}
	}
	return nil, fmt.Errorf("question %q not found in board %q", questionID, boardID)
}

func (s *MemoryBoardStore) AnswerQuestion(boardID, questionID string) error {
	q, err := s.GetQuestion(boardID, questionID)
	if err != nil {
		return err
	}
	q.Answered = true
	return nil
}

func (s *MemoryBoardStore) GetTeams() ([]*Team, error) {
	return s.teams, nil
}

func (s *MemoryBoardStore) AddTeam(name string) (*Team, error) {
	b := make([]byte, 16)
	if _, err := rand.Read(b); err != nil {
		return nil, err
	}
	id := fmt.Sprintf("%x-%x-%x-%x-%x", b[0:4], b[4:6], b[6:8], b[8:10], b[10:])
	team := &Team{ID: id, Name: name}
	s.teams = append(s.teams, team)
	return team, nil
}

func (s *MemoryBoardStore) RemoveTeam(id string) error {
	for i, t := range s.teams {
		if t.ID == id {
			s.teams = append(s.teams[:i], s.teams[i+1:]...)
			if s.currentTeamIndex >= len(s.teams) && len(s.teams) > 0 {
				s.currentTeamIndex = 0
			}
			return nil
		}
	}
	return fmt.Errorf("team %q not found", id)
}

func (s *MemoryBoardStore) AddPoints(teamID string, points int) (*Team, error) {
	for _, t := range s.teams {
		if t.ID == teamID {
			t.Score += points
			return t, nil
		}
	}
	return nil, fmt.Errorf("team %q not found", teamID)
}

func (s *MemoryBoardStore) GetCurrentTurn() (*Team, error) {
	if len(s.teams) == 0 {
		return nil, nil
	}
	return s.teams[s.currentTeamIndex], nil
}

func (s *MemoryBoardStore) NextTurn() (*Team, error) {
	if len(s.teams) == 0 {
		return nil, nil
	}
	s.currentTeamIndex = (s.currentTeamIndex + 1) % len(s.teams)
	return s.teams[s.currentTeamIndex], nil
}

func (s *MemoryBoardStore) GetSmartTenRounds() ([]*SmartTenRound, error) {
	return s.smartTen, nil
}

// AnswerSmartTen settles a variant for a team. A correct answer awards
// smartTenPoints; a wrong one takes back everything the team earned in this round
// and eliminates the team from the rest of it.
func (s *MemoryBoardStore) AnswerSmartTen(roundID, variantID, teamID string, correct bool) (*SmartTenRound, error) {
	var round *SmartTenRound
	for _, r := range s.smartTen {
		if r.ID == roundID {
			round = r
		}
	}
	if round == nil {
		return nil, fmt.Errorf("smart ten round %q not found", roundID)
	}
	var variant *SmartTenVariant
	for _, v := range round.Variants {
		if v.ID == variantID {
			variant = v
		}
	}
	if variant == nil {
		return nil, fmt.Errorf("variant %q not found in round %q", variantID, roundID)
	}
	if variant.Answered {
		return nil, fmt.Errorf("variant %q already answered", variantID)
	}

	delta := smartTenPoints
	if !correct {
		delta = -round.Earned[teamID]
	}
	if _, err := s.AddPoints(teamID, delta); err != nil {
		return nil, err
	}
	if correct {
		round.Earned[teamID] += smartTenPoints
	} else {
		round.Earned[teamID] = 0
		round.Eliminated[teamID] = true
	}
	variant.Answered = true
	return round, nil
}
