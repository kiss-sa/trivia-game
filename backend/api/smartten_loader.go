package api

import (
	"encoding/csv"
	"fmt"
	"os"
)

// LoadSmartTenFromCSV reads a CSV file with columns round_id,question,variant,answer
// and returns the rounds in file order. Every row is one variant of its round.
func LoadSmartTenFromCSV(path string) ([]*SmartTenRound, error) {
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

	rounds := []*SmartTenRound{}
	byID := map[string]*SmartTenRound{}
	if len(records) < 2 {
		return rounds, nil
	}

	for i, row := range records[1:] {
		if len(row) < 4 {
			return nil, fmt.Errorf("row %d: expected 4 columns, got %d", i+2, len(row))
		}
		round, ok := byID[row[0]]
		if !ok {
			round = &SmartTenRound{ID: row[0], Question: row[1], Earned: map[string]int{}, Eliminated: map[string]bool{}}
			byID[row[0]] = round
			rounds = append(rounds, round)
		}
		round.Variants = append(round.Variants, &SmartTenVariant{
			ID:     fmt.Sprintf("%d", len(round.Variants)+1),
			Label:  row[2],
			Answer: row[3],
		})
	}
	return rounds, nil
}
