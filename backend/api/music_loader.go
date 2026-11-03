package api

import (
	"encoding/csv"
	"fmt"
	"os"
	"strconv"
)

// LoadMusicFromCSV reads a CSV file with columns url,answer,start,end and
// returns the clips in file order. start and end (seconds) are optional.
func LoadMusicFromCSV(path string) ([]*MusicClip, error) {
	f, err := os.Open(path)
	if err != nil {
		return nil, fmt.Errorf("open csv: %w", err)
	}
	defer f.Close()

	r := csv.NewReader(f)
	r.TrimLeadingSpace = true
	r.FieldsPerRecord = -1

	records, err := r.ReadAll()
	if err != nil {
		return nil, fmt.Errorf("read csv: %w", err)
	}

	clips := []*MusicClip{}
	if len(records) < 2 {
		return clips, nil
	}

	for i, row := range records[1:] {
		if len(row) < 2 {
			return nil, fmt.Errorf("row %d: expected at least 2 columns, got %d", i+2, len(row))
		}
		clip := &MusicClip{ID: strconv.Itoa(i + 1), URL: row[0], Answer: row[1]}
		if len(row) > 2 && row[2] != "" {
			if clip.Start, err = strconv.Atoi(row[2]); err != nil {
				return nil, fmt.Errorf("row %d: invalid start %q: %w", i+2, row[2], err)
			}
		}
		if len(row) > 3 && row[3] != "" {
			if clip.End, err = strconv.Atoi(row[3]); err != nil {
				return nil, fmt.Errorf("row %d: invalid end %q: %w", i+2, row[3], err)
			}
		}
		clips = append(clips, clip)
	}
	return clips, nil
}
