import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'

interface LiquidVideoCanvasProps {
  src: string
  onEntranceComplete?: () => void
}

const LERP_FACTOR = 0.12
const MAX_CONSECUTIVE_ERRORS = 3
const SAFETY_TIMEOUT_MS = 3500
const ENTRANCE_DURATION_S = 1.4

function lerp(from: number, to: number, t: number) {
  return from + (to - from) * t
}

export default function LiquidVideoCanvas({ src, onEntranceComplete }: LiquidVideoCanvasProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [videoReady, setVideoReady] = useState(false)
  const hasEnteredRef = useRef(false)

  const targetProgressRef = useRef(0)
  const currentProgressRef = useRef(0)
  const rafRef = useRef(0)
  const isSeekingRef = useRef(false)
  const nextSeekTimeRef = useRef<number | null>(null)
  const consecutiveErrorsRef = useRef(0)
  const stoppedRef = useRef(false)

  const markReady = useCallback(() => {
    if (hasEnteredRef.current) return
    hasEnteredRef.current = true
    setVideoReady(true)
  }, [])

  useEffect(() => {
    const timeout = window.setTimeout(markReady, SAFETY_TIMEOUT_MS)
    return () => window.clearTimeout(timeout)
  }, [markReady])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const checkReadyState = () => {
      if (video.readyState >= 3) markReady()
    }
    checkReadyState()

    const handleSeeking = () => {
      isSeekingRef.current = true
    }
    const handleSeeked = () => {
      isSeekingRef.current = false
      if (nextSeekTimeRef.current !== null) {
        const time = nextSeekTimeRef.current
        nextSeekTimeRef.current = null
        video.currentTime = time
      }
    }
    const handleError = () => {
      consecutiveErrorsRef.current += 1
      if (consecutiveErrorsRef.current <= MAX_CONSECUTIVE_ERRORS) {
        video.load()
      } else {
        stoppedRef.current = true
      }
    }

    video.addEventListener('loadeddata', checkReadyState)
    video.addEventListener('canplay', checkReadyState)
    video.addEventListener('seeking', handleSeeking)
    video.addEventListener('seeked', handleSeeked)
    video.addEventListener('error', handleError)

    return () => {
      video.removeEventListener('loadeddata', checkReadyState)
      video.removeEventListener('canplay', checkReadyState)
      video.removeEventListener('seeking', handleSeeking)
      video.removeEventListener('seeked', handleSeeked)
      video.removeEventListener('error', handleError)
    }
  }, [markReady])

  useEffect(() => {
    const tick = () => {
      const video = videoRef.current
      const doc = document.documentElement
      const maxScroll = doc.scrollHeight - window.innerHeight
      const rawProgress = maxScroll > 0 ? window.scrollY / maxScroll : 0
      targetProgressRef.current = Math.min(1, Math.max(0, rawProgress))

      currentProgressRef.current += (targetProgressRef.current - currentProgressRef.current) * LERP_FACTOR
      const progress = currentProgressRef.current

      if (video && !stoppedRef.current && Number.isFinite(video.duration) && video.duration > 0) {
        const clampedTime = progress * video.duration
        if (!isSeekingRef.current && !video.seeking) {
          isSeekingRef.current = true
          video.currentTime = clampedTime
        } else {
          nextSeekTimeRef.current = clampedTime
        }
      }

      if (video) {
        const blur = progress < 0.5 ? lerp(0, 5, progress / 0.5) : lerp(5, 55, (progress - 0.5) / 0.5)
        const scale = lerp(1.03, 1.11, progress)
        video.style.filter = `blur(${blur}px)`
        video.style.transform = `scale(${scale})`
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  return (
    <div className="fixed inset-0 z-1 bg-black overflow-hidden">
      <motion.div
        className="h-full w-full"
        initial={{ scale: 1.12, opacity: 0 }}
        animate={videoReady ? { scale: 1, opacity: 1 } : undefined}
        transition={{ duration: ENTRANCE_DURATION_S, ease: 'easeOut' }}
        onAnimationComplete={onEntranceComplete}
      >
        <video
          ref={videoRef}
          className="h-full w-full object-cover"
          src={src}
          loop
          muted
          playsInline
          preload="auto"
        />
      </motion.div>
    </div>
  )
}
