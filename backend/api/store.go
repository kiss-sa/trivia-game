package api

import "fmt"

type BoardStore interface {
	GetAll() ([]*Board, error)
	GetByID(id string) (*Board, error)
	GetQuestion(boardID, questionID string) (*Question, error)
}

type MemoryBoardStore struct {
	boards map[string]*Board
}

func NewMemoryBoardStore(boards []*Board) *MemoryBoardStore {
	m := &MemoryBoardStore{boards: make(map[string]*Board)}
	for _, b := range boards {
		m.boards[b.ID] = b
	}
	return m
}

func (s *MemoryBoardStore) GetAll() ([]*Board, error) {
	result := make([]*Board, 0, len(s.boards))
	for _, b := range s.boards {
		result = append(result, b)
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
