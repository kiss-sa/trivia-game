package api

type Team struct {
	ID    string `json:"id"`
	Name  string `json:"name"`
	Score int    `json:"score"`
}

type Question struct {
	ID           string `json:"id"`
	CategoryName string `json:"categoryName"`
	QuestionText string `json:"questionText"`
	Answer       string `json:"answer"`
	Points       int    `json:"points"`
	Answered     bool   `json:"answered"`
}

type Category struct {
	ID        int64       `json:"id"`
	Name      string      `json:"name"`
	Questions []*Question `json:"questions"`
}

type Board struct {
	ID         string     `json:"id"`
	Categories []Category `json:"categories"`
}

// MusicClip is one sound bite in the music round. Start and End are seconds;
// zero means "from the beginning" / "to the end".
type MusicClip struct {
	ID     string `json:"id"`
	URL    string `json:"url"`
	Answer string `json:"answer"`
	Start  int    `json:"start"`
	End    int    `json:"end"`
}
