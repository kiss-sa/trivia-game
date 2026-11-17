package main

import (
	"log"
	"net/http"

	"trivia-game/backend/api"

	"github.com/gin-gonic/gin"
)

func main() {
	log.Println("Starting up...")

	boards, err := api.LoadBoardsFromCSV("data/boards.csv")
	if err != nil {
		log.Fatalf("Failed to load boards: %v", err)
	}
	log.Printf("Loaded %d boards", len(boards))
	smartTen, err := api.LoadSmartTenFromCSV("data/smartten.csv")
	if err != nil {
		log.Fatalf("Failed to load smart ten: %v", err)
	}
	log.Printf("Loaded %d smart ten rounds", len(smartTen))
	store := api.NewMemoryBoardStore(boards, smartTen)
	music, err := api.LoadMusicFromCSV("data/music.csv")
	if err != nil {
		log.Fatalf("Failed to load music: %v", err)
	}
	log.Printf("Loaded %d music clips", len(music))
	h := api.NewHandler(store, music)

	r := gin.Default()
	r.SetTrustedProxies(nil)

	v1 := r.Group("/api")
	v1.GET("/hello", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"message": "hi :)",
		})
	})
	v1.GET("/boards", h.GetBoards)
	v1.GET("/boards/:id", h.GetBoard)
	v1.GET("/boards/:id/questions/:questionId", h.GetQuestion)
	v1.POST("/boards/:id/questions/:questionId/answer", h.AnswerQuestion)
	v1.GET("/music", h.GetMusic)
	v1.GET("/smartten", h.GetSmartTen)
	v1.POST("/smartten/:id/variants/:variantId/answer", h.AnswerSmartTen)
	v1.GET("/teams", h.GetTeams)
	v1.POST("/teams", h.AddTeam)
	v1.DELETE("/teams/:id", h.RemoveTeam)
	v1.POST("/teams/:id/points", h.AddPoints)
	v1.POST("/teams/:id/deduct-points", h.RemovePoints)
	v1.GET("/game/turn", h.GetCurrentTurn)
	v1.POST("/game/next-turn", h.NextTurn)

	r.Run()
}
