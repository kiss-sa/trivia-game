package api

import (
	"os"
	"path/filepath"
	"testing"
)

func TestLoadBoardsBetQuestions(t *testing.T) {
	csv := "Board,Category,Points,Question,Answer\n" +
		"b1,Sport,100,Q1,A1\n" +
		"b1,Wetten,Bet on Sport,Q2,A2\n" +
		"b1,Wetten,Bet on Film,Q3,A3\n"
	path := filepath.Join(t.TempDir(), "boards.csv")
	if err := os.WriteFile(path, []byte(csv), 0o644); err != nil {
		t.Fatal(err)
	}
	boards, err := LoadBoardsFromCSV(path)
	if err != nil {
		t.Fatal(err)
	}
	cats := boards[0].Categories
	if q := cats[0].Questions[0]; q.Bet || q.Points != 100 || q.ID != "1_100" {
		t.Errorf("normal question wrong: %+v", q)
	}
	bets := cats[1].Questions
	if !bets[0].Bet || bets[0].Label != "Bet on Sport" || bets[0].Points != 0 {
		t.Errorf("bet question wrong: %+v", bets[0])
	}
	if bets[0].ID == bets[1].ID {
		t.Errorf("bet question IDs collide: %q", bets[0].ID)
	}
}

func TestGetAllKeepsLoadOrder(t *testing.T) {
	ids := []string{"z", "a", "m", "b", "y", "c"}
	var boards []*Board
	for _, id := range ids {
		boards = append(boards, &Board{ID: id})
	}
	store := NewMemoryBoardStore(boards, nil)
	for i := 0; i < 20; i++ {
		got, _ := store.GetAll()
		for j, b := range got {
			if b.ID != ids[j] {
				t.Fatalf("order changed: got %s at %d, want %s", b.ID, j, ids[j])
			}
		}
	}
}
