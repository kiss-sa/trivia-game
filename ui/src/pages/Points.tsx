import { useEffect, useState } from 'react'
import Button from '../components/Button'
import styles from './Points.module.css'

interface Team {
    id: string
    name: string
    score: number
}

export default function PointsPage() {
    const [teams, setTeams] = useState<Team[]>([])

    function fetchTeams() {
        fetch('/api/teams')
            .then((res) => res.json())
            .then(setTeams)
    }

    function addPoints(teamId: string, points: number) {
        fetch(`/api/teams/${teamId}/points`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ points }),
        })
            .then(() => window.dispatchEvent(new Event('points-changed')))
            .then(fetchTeams)
    }

    function deductPoints(teamId: string, points: number) {
        fetch(`/api/teams/${teamId}/deduct-points`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ points }),
        })
            .then(() => window.dispatchEvent(new Event('points-changed')))
            .then(fetchTeams)
    }

    useEffect(() => {
        fetchTeams()
    }, [])

    return (
        <div className={styles.container}>
            {teams.map((team) => (
                <div key={team.id} className={styles.team}>
                    <h2 className={styles.name}>{team.name}</h2>
                    <p className={styles.score}>{team.score}</p>
                    <div className={styles.buttons}>
                        {[50, 100, 200].map((pts) => (
                            <Button key={pts} onClick={() => addPoints(team.id, pts)}>
                                +{pts}
                            </Button>
                        ))}
                    </div>
                    <div className={styles.buttons}>
                        {[50, 100, 200].map((pts) => (
                            <Button key={pts} onClick={() => deductPoints(team.id, pts)}>
                                -{pts}
                            </Button>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    )
}
