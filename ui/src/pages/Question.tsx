import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import type { Question } from './Board'
import Button from '../components/Button'
import ThumbsUpButton from '../components/ThumbsUpButton'
import ThumbsDownButton from '../components/ThumbsDownButton'
import styles from './Question.module.css'

interface Team {
    id: string
    name: string
    score: number
}

export default function QuestionPage() {
    const { boardId, questionId } = useParams<{ boardId: string; questionId: string }>()
    const navigate = useNavigate()
    const [question, setQuestion] = useState<Question | null>(null)
    const [showAnswer, setShowAnswer] = useState(false)
    const [currentTeam, setCurrentTeam] = useState<Team | null>(null)
    const [betInput, setBetInput] = useState('')
    const [bet, setBet] = useState<number | null>(null)

    // Bet questions have no fixed points: the team wagers before seeing the question.
    const maxBet = Math.max(currentTeam?.score ?? 0, 0)
    const betValue = Math.floor(Number(betInput))
    const betValid = betInput !== '' && Number.isFinite(betValue) && betValue >= 0 && betValue <= maxBet

    function adjustPoints(endpoint: 'points' | 'deduct-points', amount: number) {
        if (!currentTeam || amount <= 0) return Promise.resolve()
        return fetch(`/api/teams/${currentTeam.id}/${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ points: amount }),
        }).then(() => window.dispatchEvent(new Event('points-changed')))
    }

    function skipTurn() {
        const penalty = question?.bet ? adjustPoints('deduct-points', bet ?? 0) : Promise.resolve()
        penalty
            .then(() => fetch('/api/game/next-turn', { method: 'POST' }))
            .then(() => fetch(`/api/boards/${boardId}/questions/${questionId}/answer`, { method: 'POST' }))
            .then(() => window.dispatchEvent(new Event('turn-changed')))
            .then(() => navigate(`/board/${boardId}`))
    }

    function markAnswered() {
        const awardPoints = question
            ? adjustPoints('points', question.bet ? bet ?? 0 : question.points)
            : Promise.resolve()

        awardPoints
            .then(() => fetch(`/api/boards/${boardId}/questions/${questionId}/answer`, { method: 'POST' }))
            .then(() => fetch('/api/game/next-turn', { method: 'POST' }))
            .then(() => window.dispatchEvent(new Event('turn-changed')))
            .then(() => navigate(`/board/${boardId}`))
    }

    useEffect(() => {
        fetch(`/api/boards/${boardId}/questions/${questionId}`)
            .then((res) => res.json())
            .then((question: Question) => setQuestion(question))
        fetch('/api/game/turn')
            .then((res) => res.json())
            .then((team: Team | null) => setCurrentTeam(team))
    }, [boardId, questionId])

    if (!question) return null

    if (question.bet && bet === null) {
        return (
            <div className={styles.container}>
                <p className={styles.meta}>{question.categoryName} — {question.label}</p>
                <p className={styles.questionText}>
                    {currentTeam ? `${currentTeam.name}, how many points do you bet?` : 'How many points do you bet?'}
                </p>
                <div className={styles.betArea}>
                    <input
                        className={styles.betInput}
                        type="number"
                        min={0}
                        max={maxBet}
                        step={1}
                        autoFocus
                        value={betInput}
                        onChange={(e) => setBetInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && betValid && setBet(betValue)}
                    />
                    {currentTeam && <span className={styles.betHint}>max {maxBet}</span>}
                </div>
                <div className={styles.actions}>
                    <Button onClick={() => setBet(betValue)} disabled={!betValid}>Show Question</Button>
                    <Button onClick={() => navigate(`/board/${boardId}`)}>Back</Button>
                </div>
            </div>
        )
    }

    return (
        <div className={styles.container}>
            <p className={styles.meta}>{question.categoryName} — {question.bet ? `${question.label} (bet: ${bet})` : question.points}</p>
            <p className={styles.questionText}>{question.questionText}</p>
            <div className={styles.answerArea}>
                {showAnswer
                    ? <p className={styles.answer}>{question.answer}</p>
                    : <Button onClick={() => setShowAnswer(true)}>Show Answer</Button>
                }
            </div>
            <div className={styles.actions}>
                {showAnswer && <ThumbsUpButton onClick={markAnswered} />}
                {showAnswer && <ThumbsDownButton onClick={skipTurn} />}
                <Button onClick={() => navigate(`/board/${boardId}`)}>Back</Button>
            </div>
        </div>
    )
}
