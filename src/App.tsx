import { useRef, useState } from 'react'
import { useScroll } from 'motion/react'
import LiquidVideoCanvas from './components/LiquidVideoCanvas'
import ProgressiveBlur from './components/ProgressiveBlur'
import Header from './components/Header'
import Hero from './components/Hero'
import useLenis from './hooks/useLenis'

const VIDEO_SRC =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260618_100841_e2e90f11-7266-46f0-9e36-00fe38315b91.mp4'

export default function App() {
  useLenis()

  const containerRef = useRef<HTMLDivElement>(null)
  const [entranceComplete, setEntranceComplete] = useState(false)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  })

  return (
    <div ref={containerRef} className="relative h-[300vh] overflow-x-hidden">
      <LiquidVideoCanvas src={VIDEO_SRC} onEntranceComplete={() => setEntranceComplete(true)} />
      <ProgressiveBlur />
      <Header visible={entranceComplete} />
      <Hero scrollYProgress={scrollYProgress} entranceComplete={entranceComplete} />
    </div>
  )
}
