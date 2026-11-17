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
	// Label is the button text for a bet question (e.g. "Sport"). When Bet is
	// true the question has no fixed points; the team wagers points before
	// seeing the question.
	Label    string `json:"label,omitempty"`
	Bet      bool   `json:"bet"`
	Answered bool   `json:"answered"`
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

// SmartTenVariant is one of the ten options around the central question,
// e.g. the label "Australia" for the question "What is the capital of this country?".
type SmartTenVariant struct {
	ID       string `json:"id"`
	Label    string `json:"label"`
	Answer   string `json:"answer"`
	Answered bool   `json:"answered"`
}

// SmartTenRound is one "smart ten" board. Earned tracks the points each team
// (by team ID) has won in this round, which are forfeited on a wrong answer.
// A team that answers wrong is Eliminated for the rest of the round.
type SmartTenRound struct {
	ID         string             `json:"id"`
	Question   string             `json:"question"`
	Variants   []*SmartTenVariant `json:"variants"`
	Earned     map[string]int     `json:"earned"`
	Eliminated map[string]bool    `json:"eliminated"`
}
