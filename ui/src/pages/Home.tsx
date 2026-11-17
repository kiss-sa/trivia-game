import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import appStyles from '../App.module.css'
import styles from './Home.module.css'
import type { Board } from './Board'

interface Team {
  id: string
  name: string
}

export default function Home() {
  const [boards, setBoards] = useState<Board[]>([])
  const [teams, setTeams] = useState<Team[]>([])
  const [teamInput, setTeamInput] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    fetch('/api/boards').then((res) => res.json()).then(setBoards)
    fetch('/api/teams').then((res) => res.json()).then(setTeams)
  }, [])

  function handleAddTeam() {
    const name = teamInput.trim()
    if (!name) return
    fetch('/api/teams', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    })
      .then((res) => res.json())
      .then((team: Team) => {
        setTeams((prev) => [...prev, team])
        setTeamInput('')
      })
  }

  function handleRemoveTeam(id: string) {
    fetch(`/api/teams/${id}`, { method: 'DELETE' }).then(() => {
      setTeams((prev) => prev.filter((t) => t.id !== id))
    })
  }

  return (
    <div className={`${appStyles.page} ${styles.home}`}>
      <h1 className={appStyles.title}>Trivia Night</h1>

      <div className={styles.columns}>
      <div className={styles.teamSection}>
        <h2 className={styles.sectionTitle}>Teams</h2>
        <div className={styles.teamInput}>
          <input
            className={styles.input}
            type="text"
            placeholder="Team name"
            value={teamInput}
            onChange={(e) => setTeamInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddTeam()}
          />
          <Button onClick={handleAddTeam} disabled={!teamInput.trim()}>
            Add Team
          </Button>
        </div>
        {teams.length > 0 && (
          <ul className={styles.teamList}>
            {teams.map((team) => (
              <li key={team.id} className={styles.teamItem}>
                <span>{team.name}</span>
                <button className={styles.removeButton} onClick={() => handleRemoveTeam(team.id)}>✕</button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className={styles.rightColumn}>
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Boards</h2>
        <div className={styles.boardGrid}>
          {boards.map((board) => (
            <Button key={board.id} onClick={() => navigate(`/board/${board.id}`)}>
              {board.id}
            </Button>
          ))}
        </div>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Special Rounds</h2>
        <div className={styles.boardGrid}>
          <Button onClick={() => navigate('/smartten')}>Smart Ten</Button>
          <Button onClick={() => navigate('/music')}>Music Round</Button>
        </div>
      </div>

      <div className={styles.section}>
        <div className={styles.boardGrid}>
          <Button className={styles.wide} onClick={() => navigate('/points')}>Points</Button>
        </div>
      </div>
      </div>
      </div>
    </div>
  )
}
