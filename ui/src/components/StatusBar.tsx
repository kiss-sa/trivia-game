import { useEffect, useState } from 'react'
import styles from './StatusBar.module.css'

interface Team {
    id: string
    name: string
    score: number
}

export default function StatusBar() {
    const [teams, setTeams] = useState<Team[]>([])
    const [currentTeamId, setCurrentTeamId] = useState<string | null>(null)

    function fetchTurn() {
        fetch('/api/game/turn')
            .then((res) => res.json())
            .then((team: Team | null) => setCurrentTeamId(team?.id ?? null))
    }

    function fetchTeams() {
        fetch('/api/teams')
            .then((res) => res.json())
            .then(setTeams)
    }

    useEffect(() => {
        fetchTeams()
        fetchTurn()

        window.addEventListener('turn-changed', fetchTurn)
        window.addEventListener('points-changed', fetchTeams)
        return () => {
            window.removeEventListener('turn-changed', fetchTurn)
            window.removeEventListener('points-changed', fetchTeams)
        }
    }, [])

    if (teams.length === 0) return null

    return (
        <div className={styles.bar}>
            {teams.map((team) => (
                <div
                    key={team.id}
                    className={`${styles.team} ${team.id === currentTeamId ? styles.active : ''}`}
                >
                    <span className={styles.name}>{team.name}</span>
                    <span className={styles.score}>{team.score}</span>
                </div>
            ))}
        </div>
    )
}
