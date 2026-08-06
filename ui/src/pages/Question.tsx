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
}

export default function QuestionPage() {
    const { boardId, questionId } = useParams<{ boardId: string; questionId: string }>()
    const navigate = useNavigate()
    const [question, setQuestion] = useState<Question | null>(null)
    const [showAnswer, setShowAnswer] = useState(false)
    const [currentTeam, setCurrentTeam] = useState<Team | null>(null)

    function skipTurn() {
        fetch('/api/game/next-turn', { method: 'POST' })
            .then(() => fetch(`/api/boards/${boardId}/questions/${questionId}/answer`, { method: 'POST' }))
            .then(() => window.dispatchEvent(new Event('turn-changed')))
            .then(() => navigate(`/board/${boardId}`))
    }

    function markAnswered() {
        const awardPoints = currentTeam && question
            ? fetch(`/api/teams/${currentTeam.id}/points`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ points: question.points }),
              }).then(() => window.dispatchEvent(new Event('points-changed')))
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

    return (
        <div className={styles.container}>
            <p className={styles.meta}>{question.categoryName} — {question.points}</p>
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
