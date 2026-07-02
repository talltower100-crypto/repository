import { useState } from 'react'
import { motion, useMotionValueEvent, useTransform, type MotionValue } from 'motion/react'
import ScrambleIn from './ScrambleIn'

interface HeroProps {
  scrollYProgress: MotionValue<number>
  entranceComplete: boolean
}

const DESCRIPTION =
  'Built at the intersection of neuroscience and artificial intelligence. SynapseX continuously maps neural pathways, cognitive load, and physiological states into a single adaptive intelligence layer.'

const HEADING_CLASS =
  'font-light leading-[0.95] tracking-[-0.03em] text-white text-[50px] sm:text-[70px] md:text-[85px] lg:text-[100px]'

export default function Hero({ scrollYProgress, entranceComplete }: HeroProps) {
  const [progress, setProgress] = useState(0)

  useMotionValueEvent(scrollYProgress, 'change', (v) => setProgress(v))

  const heroOpacity = useTransform(scrollYProgress, [0, 0.26], [1, 0])
  const heroScale = useTransform(scrollYProgress, [0, 0.26], [1, 0.96])
  const descOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0])
  const descY = useTransform(scrollYProgress, [0, 0.12], [0, -30])

  return (
    <motion.div style={{ opacity: heroOpacity, scale: heroScale }} className="sticky top-0 z-10 h-screen">
      <motion.div
        initial={{ opacity: 0 }}
        animate={entranceComplete ? { opacity: 1 } : undefined}
        transition={{ duration: 1.0 }}
        className="relative h-full px-4 pt-20 pb-36 sm:px-8"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="mx-auto flex h-full min-h-[80vh] max-w-7xl flex-col justify-between">
          <div className="flex items-start justify-between">
            <h1 className={HEADING_CLASS}>
              <div>
                <ScrambleIn text="Brain" scrollProgress={progress} trigger={entranceComplete} delay={0} />
              </div>
              <div>
                <ScrambleIn text="And Body" scrollProgress={progress} trigger={entranceComplete} delay={150} />
              </div>
            </h1>
            <div className="hidden md:block" />
          </div>

          <div className="flex items-end justify-between gap-8">
            <motion.div style={{ opacity: descOpacity, y: descY }}>
              <motion.p
                initial={{ opacity: 0, y: 25 }}
                animate={entranceComplete ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.9, ease: [0.215, 0.61, 0.355, 1], delay: 0.2 }}
                className="max-w-sm text-[14px] leading-relaxed text-white/60 sm:text-[15px]"
              >
                {DESCRIPTION}
              </motion.p>
            </motion.div>

            <h2 className={`flex flex-col items-end text-right ${HEADING_CLASS}`}>
              <div>
                <ScrambleIn text="One" scrollProgress={progress} trigger={entranceComplete} delay={300} />
              </div>
              <div>
                <ScrambleIn text="Network" scrollProgress={progress} trigger={entranceComplete} delay={450} />
              </div>
            </h2>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
