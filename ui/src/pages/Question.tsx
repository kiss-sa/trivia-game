import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import type { Question } from './Board'
import Button from '../components/Button'
import styles from './Question.module.css'

export default function QuestionPage() {
    const { boardId, questionId } = useParams<{ boardId: string; questionId: string }>()
    const navigate = useNavigate()
    const [question, setQuestion] = useState<Question | null>(null)
    const [showAnswer, setShowAnswer] = useState(false)

    useEffect(() => {
        fetch(`/api/boards/${boardId}/questions/${questionId}`)
            .then((res) => res.json())
            .then((question: Question) => setQuestion(question))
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
            <Button onClick={() => navigate(`/board/${boardId}`)}>Back</Button>
        </div>
    )
}
