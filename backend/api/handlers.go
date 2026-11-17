package api

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	store BoardStore
	music []*MusicClip
}

func NewHandler(store BoardStore, music []*MusicClip) *Handler {
	return &Handler{store: store, music: music}
}

func (h *Handler) GetBoards(c *gin.Context) {
	boards, err := h.store.GetAll()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, boards)
}

func (h *Handler) GetBoard(c *gin.Context) {
	board, err := h.store.GetByID(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, board)
}

func (h *Handler) GetQuestion(c *gin.Context) {
	question, err := h.store.GetQuestion(c.Param("id"), c.Param("questionId"))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, question)
}

func (h *Handler) AnswerQuestion(c *gin.Context) {
	err := h.store.AnswerQuestion(c.Param("id"), c.Param("questionId"))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.Status(http.StatusNoContent)
}

func (h *Handler) GetTeams(c *gin.Context) {
	teams, err := h.store.GetTeams()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, teams)
}

func (h *Handler) AddTeam(c *gin.Context) {
	var body struct {
		Name string `json:"name" binding:"required"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	team, err := h.store.AddTeam(body.Name)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, team)
}

func (h *Handler) RemoveTeam(c *gin.Context) {
	err := h.store.RemoveTeam(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.Status(http.StatusNoContent)
}

func (h *Handler) AddPoints(c *gin.Context) {
	var body struct {
		Points int `json:"points" binding:"required"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	team, err := h.store.AddPoints(c.Param("id"), body.Points)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, team)
}

func (h *Handler) RemovePoints(c *gin.Context) {
	var body struct {
		Points int `json:"points" binding:"required"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	team, err := h.store.AddPoints(c.Param("id"), -body.Points)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, team)
}

func (h *Handler) GetCurrentTurn(c *gin.Context) {
	team, err := h.store.GetCurrentTurn()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, team)
}

func (h *Handler) NextTurn(c *gin.Context) {
	team, err := h.store.NextTurn()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, team)
}

func (h *Handler) GetMusic(c *gin.Context) {
	c.JSON(http.StatusOK, h.music)
}

func (h *Handler) GetSmartTen(c *gin.Context) {
	rounds, err := h.store.GetSmartTenRounds()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, rounds)
}

func (h *Handler) AnswerSmartTen(c *gin.Context) {
	var body struct {
		TeamID  string `json:"teamId" binding:"required"`
		Correct bool   `json:"correct"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	round, err := h.store.AnswerSmartTen(c.Param("id"), c.Param("variantId"), body.TeamID, body.Correct)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, round)
}
