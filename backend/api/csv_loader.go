package api

import (
	"encoding/csv"
	"fmt"
	"os"
	"strconv"
	"strings"
)

// LoadBoardsFromCSV reads a CSV file with columns board_id,category,points,question,answer.
// The points column may hold a label instead of a number to create a bet question
// and returns a slice of Board structs.
func LoadBoardsFromCSV(path string) ([]*Board, error) {
	f, err := os.Open(path)
	if err != nil {
		return nil, fmt.Errorf("open csv: %w", err)
	}
	defer f.Close()

	r := csv.NewReader(f)
	r.TrimLeadingSpace = true

	records, err := r.ReadAll()
	if err != nil {
		return nil, fmt.Errorf("read csv: %w", err)
	}

	if len(records) < 2 {
		return nil, fmt.Errorf("csv has no data rows")
	}

	// skip header row
	rows := records[1:]

	// boardID -> categoryName -> questions
	type boardData struct {
		categories map[string][]*Question
		order      []string // insertion order for categories
	}
	boards := map[string]*boardData{}
	boardOrder := []string{}

	for i, row := range rows {
		if len(row) < 5 {
			return nil, fmt.Errorf("row %d: expected 5 columns, got %d", i+2, len(row))
		}
		boardID := row[0]
		category := row[1]
		// A numeric value is a normal question worth that many points; any
		// other text makes it a "bet on" question whose button shows the text.
		points, err := strconv.Atoi(strings.TrimSpace(row[2]))
		label := ""
		if err != nil {
			label = strings.TrimSpace(row[2])
			if label == "" {
				return nil, fmt.Errorf("row %d: points/label is empty", i+2)
			}
			points = 0
		}
		question := row[3]
		answer := row[4]

		bd, exists := boards[boardID]
		if !exists {
			bd = &boardData{categories: map[string][]*Question{}}
			boards[boardID] = bd
			boardOrder = append(boardOrder, boardID)
		}

		if _, ok := bd.categories[category]; !ok {
			bd.order = append(bd.order, category)
		}
		bd.categories[category] = append(bd.categories[category], &Question{
			QuestionText: question,
			Answer:       answer,
			Points:       points,
			Label:        label,
			Bet:          label != "",
		})
	}

	result := make([]*Board, 0, len(boardOrder))
	for _, boardID := range boardOrder {
		bd := boards[boardID]
		cats := make([]Category, 0, len(bd.order))
		for i, catName := range bd.order {
			catID := int64(i + 1)
			questions := bd.categories[catName]
			for qi, q := range questions {
				if q.Bet {
					q.ID = fmt.Sprintf("%d_bet%d", catID, qi+1)
				} else {
					q.ID = fmt.Sprintf("%d_%d", catID, q.Points)
				}
				q.CategoryName = catName
			}
			cats = append(cats, Category{
				ID:        catID,
				Name:      catName,
				Questions: questions,
			})
		}
		result = append(result, &Board{
			ID:         boardID,
			Categories: cats,
		})
	}

	return result, nil
}
