"use client"

import { useEffect, useState } from 'react'
import { useSpring, animated } from '@react-spring/web'

interface AnimatedCounterProps {
  from: number
  to: number
  duration?: number
  prefix?: string
  suffix?: string
  decimals?: number
}

export function AnimatedCounter({
  from,
  to,
  duration = 1000,
  prefix = '',
  suffix = '',
  decimals = 0,
}: AnimatedCounterProps) {
  const [currentValue, setCurrentValue] = useState(from)

  const { number } = useSpring({
    from: { number: from },
    to: { number: to },
    config: { duration: duration },
    onRest: () => setCurrentValue(to), // Ensure final value is exact
  })

  useEffect(() => {
    setCurrentValue(from) // Reset current value when 'from' changes
  }, [from])

  return (
    <animated.span>
      {number.to((n) => `${prefix}${n.toFixed(decimals)}${suffix}`)}
    </animated.span>
  )
}
