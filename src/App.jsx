import { motion } from 'framer-motion'

export default function App() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={{ padding: '2rem', fontFamily: 'sans-serif' }}
    >
      <h1>Framer Motion is installed</h1>
      <p>This component fades and slides in using framer-motion.</p>
    </motion.div>
  )
}
