import { useEffect, useRef, useState } from 'react'
import Button from '../components/Button'
import styles from './Music.module.css'

const POINTS = 50

interface Team {
    id: string
    name: string
    score: number
}

interface Clip {
    id: string
    url: string
    answer: string
    start: number
    end: number
}

// Minimal typing for the parts of the YouTube IFrame API we use.
interface YTPlayer {
    loadVideoById(opts: { videoId: string; startSeconds?: number; endSeconds?: number }): void
    cueVideoById(opts: { videoId: string; startSeconds?: number; endSeconds?: number }): void
    playVideo(): void
    pauseVideo(): void
    stopVideo(): void
    destroy(): void
}

interface YTNamespace {
    Player: new (
        el: HTMLElement,
        opts: { events: { onReady: () => void; onStateChange: (e: { data: number }) => void } },
    ) => YTPlayer
    PlayerState: { PLAYING: number }
}

declare global {
    interface Window {
        YT?: YTNamespace
        onYouTubeIframeAPIReady?: () => void
    }
}

let apiPromise: Promise<YTNamespace> | null = null

function loadYouTubeApi(): Promise<YTNamespace> {
    if (window.YT?.Player) return Promise.resolve(window.YT)
    apiPromise ??= new Promise((resolve) => {
        window.onYouTubeIframeAPIReady = () => resolve(window.YT!)
        const script = document.createElement('script')
        script.src = 'https://www.youtube.com/iframe_api'
        document.head.appendChild(script)
    })
    return apiPromise
}

function videoIdFromUrl(url: string): string | null {
    try {
        const u = new URL(url)
        if (u.hostname === 'youtu.be') return u.pathname.slice(1)
        return u.searchParams.get('v') ?? u.pathname.split('/').pop() ?? null
    } catch {
        return null
    }
}

export default function MusicPage() {
    const [clips, setClips] = useState<Clip[]>([])
    const [teams, setTeams] = useState<Team[]>([])
    const [index, setIndex] = useState(0)
    const [showAnswer, setShowAnswer] = useState(false)
    const [playing, setPlaying] = useState(false)
    const [ready, setReady] = useState(false)
    const playerHost = useRef<HTMLDivElement>(null)
    const player = useRef<YTPlayer | null>(null)

    const clip = clips[index] as Clip | undefined
    const videoId = clip ? videoIdFromUrl(clip.url) : null

    function fetchTeams() {
        fetch('/api/teams').then((res) => res.json()).then(setTeams)
    }

    useEffect(() => {
        fetch('/api/music').then((res) => res.json()).then(setClips)
        fetchTeams()
    }, [])

    useEffect(() => {
        let cancelled = false
        loadYouTubeApi().then((YT) => {
            if (cancelled || !playerHost.current) return
            // The API replaces the element it is given, so hand it a fresh child.
            const el = document.createElement('div')
            playerHost.current.replaceChildren(el)
            player.current = new YT.Player(el, {
                events: {
                    onReady: () => setReady(true),
                    onStateChange: (e) => setPlaying(e.data === YT.PlayerState.PLAYING),
                },
            })
        })
        return () => {
            cancelled = true
            player.current?.destroy()
            player.current = null
            setReady(false)
        }
    }, [])

    function startClip() {
        if (!videoId) return
        player.current?.loadVideoById({
            videoId,
            startSeconds: clip!.start || undefined,
            endSeconds: clip!.end || undefined,
        })
    }

    function togglePlay() {
        if (playing) player.current?.pauseVideo()
        else startClip()
    }

    function nextClip() {
        player.current?.stopVideo()
        setShowAnswer(false)
        setIndex((i) => i + 1)
    }

    function awardPoints(teamId: string) {
        fetch(`/api/teams/${teamId}/points`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ points: POINTS }),
        })
            .then(() => window.dispatchEvent(new Event('points-changed')))
            .then(fetchTeams)
    }

    const finished = clips.length > 0 && !clip

    return (
        <div className={styles.container}>
            {/* Audio only: the player stays mounted but invisible, so nothing gives the song away. */}
            <div ref={playerHost} className={styles.player} aria-hidden="true" />

            <p className={styles.meta}>
                Music Round{clip && ` — ${index + 1} / ${clips.length}`}
            </p>

            {clips.length === 0 && <p className={styles.message}>No sounds loaded</p>}
            {finished && <p className={styles.message}>Round over!</p>}

            {clip && (
                <div className={styles.body}>
                    <div className={styles.controls}>
                        <div className={styles.mystery}>{playing ? '♪' : '?'}</div>

                        <div className={styles.actions}>
                            <Button onClick={togglePlay} disabled={!ready || !videoId}>
                                {playing ? 'Pause' : 'Play'}
                            </Button>
                            <Button onClick={nextClip}>Next</Button>
                        </div>

                        <div className={styles.answerArea}>
                            {showAnswer
                                ? <p className={styles.answer}>{clip.answer}</p>
                                : <Button onClick={() => setShowAnswer(true)}>Show Answer</Button>
                            }
                        </div>
                    </div>

                    <div className={styles.teams}>
                        {teams.map((team) => (
                            <div key={team.id} className={styles.team}>
                                <span className={styles.score}>{team.score}</span>
                                <Button onClick={() => awardPoints(team.id)}>
                                    {team.name} +{POINTS}
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
