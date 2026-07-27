'use client'

import { motion } from 'framer-motion'

interface RevealProps {
  children: React.ReactNode
  y?: number
  x?: number
  delay?: number
  duration?: number
  amount?: number
  className?: string
}

export default function Reveal({
  children,
  y = 40,
  x = 0,
  delay = 0,
  duration = 0.5,
  amount = 0.3,
  className = '',
}: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
