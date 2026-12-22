import { useEffect, useRef, useState } from 'react'

const VIDEO_SRC = '/lp/assets/hero-ledger.mp4#t=0.01'
const FRAME_SRC = '/lp/assets/img/apple/macbook-pro-14-silver.png'

type Variant = 'pc' | 'sp'

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M8 5.5v13l11-6.5z" />
    </svg>
  )
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M7 5h3.2v14H7zm6.8 0H17v14h-3.2z" />
    </svg>
  )
}

function HeroMacPlayer({ variant }: { variant: Variant }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const loadedRef = useRef(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.muted = true
    video.defaultMuted = true

    const sync = () => setPlaying(!video.paused && !video.ended)
    video.addEventListener('play', sync)
    video.addEventListener('pause', sync)
    video.addEventListener('ended', sync)
    return () => {
      video.removeEventListener('play', sync)
      video.removeEventListener('pause', sync)
      video.removeEventListener('ended', sync)
      video.pause()
    }
  }, [])

  useEffect(() => {
    const root = rootRef.current
    const video = videoRef.current
    if (!root || !video) return

    let observer: IntersectionObserver | null = null
    const loadVideo = () => {
      if (loadedRef.current) return
      loadedRef.current = true
      video.src = VIDEO_SRC
      void video.play().catch(() => setPlaying(false))
    }
    const watch = () => {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            loadVideo()
            observer?.disconnect()
          }
        },
        { rootMargin: '100%', threshold: 0 },
      )
      observer.observe(root)
    }

    if (document.readyState === 'complete') watch()
    else window.addEventListener('load', watch, { once: true })

    return () => {
      window.removeEventListener('load', watch)
      observer?.disconnect()
    }
  }, [])

  function toggle() {
    const video = videoRef.current
    if (!video) return
    if (!loadedRef.current) {
      loadedRef.current = true
      video.src = VIDEO_SRC
      void video.play().catch(() => setPlaying(false))
      return
    }
    if (video.paused) void video.play().catch(() => setPlaying(false))
    else video.pause()
  }

  return (
    <div ref={rootRef} className={`device device--${variant}`} data-hero-mac={variant}>
      <div className="device__screen" aria-label="予約台帳の画面">
        <div className="device__player" {...(playing ? { 'is-playing': '' } : {})}>
          <video
            ref={videoRef}
            loop
            autoPlay
            playsInline
            muted
            preload="metadata"
            disablePictureInPicture
          />
          <button
            type="button"
            className="device__toggle"
            aria-label={playing ? 'Pause' : 'Play'}
            onClick={(event) => {
              event.preventDefault()
              toggle()
            }}
            onKeyDown={(event) => {
              if (event.key === ' ') event.preventDefault()
            }}
          >
            <span className="device__toggle-play">
              <PlayIcon />
            </span>
            <span className="device__toggle-pause">
              <PauseIcon />
            </span>
          </button>
        </div>
      </div>
      <img className="device__frame" src={FRAME_SRC} width="3860" height="2540" alt="" />
    </div>
  )
}

/** Studio ヒーローと同じく、PC用とスマホ用の Mac 動画を別々に持つ */
export function HeroMacVideo() {
  return (
    <>
      <HeroMacPlayer variant="pc" />
      <HeroMacPlayer variant="sp" />
    </>
  )
}
