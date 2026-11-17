import { useEffect, useState } from 'react'
import Button from '../components/Button'
import styles from './SmartTen.module.css'

const POINTS = 100

// Button size and ring radius, as a percentage of the (square) board.
const BUTTON_WIDTH = 19
const BUTTON_HEIGHT = 10
const RADIUS = 40

// Position of variant `index` (0-based) on the ring, clockwise from the top.
function ringPosition(index: number, total: number): React.CSSProperties {
    const angle = (index / total) * 2 * Math.PI
    return {
        left: `${50 + RADIUS * Math.sin(angle)}%`,
        top: `${50 - RADIUS * Math.cos(angle)}%`,
        width: `${BUTTON_WIDTH}%`,
        height: `${BUTTON_HEIGHT}%`,
        marginLeft: `${-BUTTON_WIDTH / 2}%`,
        marginTop: `${-BUTTON_HEIGHT / 2}%`,
    }
}

export interface SmartTenVariant {
    id: string
    label: string
    answer: string
    answered: boolean
}

export interface SmartTenRound {
    id: string
    question: string
    variants: SmartTenVariant[]
    earned: Record<string, number>
    eliminated: Record<string, boolean>
}

interface Team {
    id: string
    name: string
}

// Which round was showing, so leaving to the home page and coming back keeps the place.
let lastIndex = 0

export default function SmartTenPage() {
    const [rounds, setRounds] = useState<SmartTenRound[]>([])
    const [index, setIndex] = useState(lastIndex)
    const [teams, setTeams] = useState<Team[]>([])
    const [currentTeam, setCurrentTeam] = useState<Team | null>(null)
    const [selected, setSelected] = useState<SmartTenVariant | null>(null)

    function fetchTurn() {
        fetch('/api/game/turn')
            .then((res) => res.json())
            .then((team: Team | null) => setCurrentTeam(team))
    }

    useEffect(() => {
        fetch('/api/smartten')
            .then((res) => res.json())
            .then(setRounds)
        fetch('/api/teams').then((res) => res.json()).then(setTeams)
        fetchTurn()
    }, [])

    const round = rounds[index] as SmartTenRound | undefined

    function goTo(next: number) {
        lastIndex = next
        setIndex(next)
        setSelected(null)
    }

    // Move the turn on, passing over teams that are out of this round.
    async function advanceTurn(inRound: SmartTenRound) {
        for (let i = 0; i < teams.length; i++) {
            const team: Team | null = await fetch('/api/game/next-turn', { method: 'POST' }).then((res) => res.json())
            if (!team || !inRound.eliminated[team.id]) break
        }
        window.dispatchEvent(new Event('turn-changed'))
        fetchTurn()
    }

    async function settle(correct: boolean) {
        if (!round || !selected || !currentTeam) return
        const updated: SmartTenRound = await fetch(`/api/smartten/${round.id}/variants/${selected.id}/answer`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ teamId: currentTeam.id, correct }),
        }).then((res) => res.json())
        setRounds((prev) => prev.map((r) => (r.id === updated.id ? updated : r)))
        setSelected(null)
        window.dispatchEvent(new Event('points-changed'))
        await advanceTurn(updated)
    }

    if (!round) return null

    const remaining = round.variants.filter((v) => !v.answered).length
    const allOut = teams.length > 0 && teams.every((t) => round.eliminated[t.id])
    const currentOut = currentTeam !== null && round.eliminated[currentTeam.id]
    const roundOver = remaining === 0 || allOut
    const atRisk = currentTeam ? round.earned[currentTeam.id] ?? 0 : 0

    return (
        <div className={styles.stage}>
            <div className={styles.nav}>
                <Button onClick={() => goTo(index - 1)} disabled={index === 0}>Previous</Button>
                <span className={styles.navCount}>{index + 1} / {rounds.length}</span>
                <Button onClick={() => goTo(index + 1)} disabled={index === rounds.length - 1}>Next</Button>
            </div>
            <div className={styles.ring}>
                {round.variants.map((variant, index) => {
                    const isSelected = variant.id === selected?.id
                    return (
                        <Button
                            key={variant.id}
                            disabled={variant.answered || !currentTeam || currentOut}
                            onClick={() => setSelected(variant)}
                            style={{
                                ...ringPosition(index, round.variants.length),
                                ...(variant.answered && { backgroundColor: 'var(--color-bg)', opacity: 0.4 }),
                                ...(isSelected && { backgroundColor: 'var(--color-secondary)' }),
                            }}
                        >
                            {isSelected || variant.answered? variant.answer : variant.label}
                        </Button>
                    )
                })}
                <div className={styles.center}>
                    <h1 className={styles.title}>{round.question}</h1>
                    {roundOver && <p className={styles.info}>Round over!</p>}
                    {!roundOver && !currentTeam && <p className={styles.info}>Add teams on the home page</p>}
                    {!roundOver && currentTeam && currentOut && (
                        <>
                            <p className={styles.info}>{currentTeam.name} is out this round</p>
                            <div className={styles.actions}>
                                <Button onClick={() => advanceTurn(round)}>Skip</Button>
                            </div>
                        </>
                    )}
                    {!roundOver && currentTeam && !currentOut && (
                        <>
                            <p className={styles.info}>
                                {currentTeam.name}{selected ? '' : ', pick a number'}
                            </p>
                            {selected ? (
                                <div className={styles.actions}>
                                    <Button onClick={() => settle(true)}>+{POINTS}</Button>
                                    <Button onClick={() => settle(false)}>Lose all ({atRisk})</Button>
                                </div>
                            ) : (
                                <p className={styles.risk}>At risk: {atRisk}</p>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}
