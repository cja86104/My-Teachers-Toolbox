import { motion } from 'framer-motion'

/**
 * Editorial reveal: slight offset slide + fade. No bounce, ease-out only.
 */
export default function Reveal({
  children,
  y = 40,
  x = 0,
  delay = 0,
  duration = 0.5,
  amount = 0.3,
  className = '',
  as = 'div',
}) {
  const MotionTag = motion[as] || motion.div
  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </MotionTag>
  )
}