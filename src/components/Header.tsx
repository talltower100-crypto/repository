import { useState } from 'react'
import { motion } from 'motion/react'
import Logo from './Logo'
import ScrambleText from './ScrambleText'

interface HeaderProps {
  visible: boolean
}

export default function Header({ visible }: HeaderProps) {
  const [isDownloadHovered, setIsDownloadHovered] = useState(false)

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50 flex h-9 items-center justify-between bg-transparent px-4 sm:h-20 sm:px-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.8 }}
    >
      <motion.div
        className="flex h-9 items-center gap-2 rounded-[14px] bg-white/15 px-3 backdrop-blur-md sm:h-12 sm:px-5"
        whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.22)' }}
        whileTap={{ scale: 0.98 }}
      >
        <Logo className="h-4 w-4 text-white sm:h-5 sm:w-5" />
        <span className="text-[13px] font-medium text-white sm:text-base">SynapseX</span>
      </motion.div>

      <motion.button
        type="button"
        className="flex h-9 items-center gap-2 rounded-full bg-white px-4 text-black sm:h-12 sm:px-6"
        onHoverStart={() => setIsDownloadHovered(true)}
        onHoverEnd={() => setIsDownloadHovered(false)}
        whileHover={{ scale: 1.03, backgroundColor: '#e2e2e6' }}
        whileTap={{ scale: 0.97 }}
      >
        <i className="bi bi-apple text-[13px] sm:text-base" />
        <ScrambleText
          text="Download"
          isHovered={isDownloadHovered}
          className="text-[13px] font-medium sm:text-base"
        />
      </motion.button>
    </motion.header>
  )
}
