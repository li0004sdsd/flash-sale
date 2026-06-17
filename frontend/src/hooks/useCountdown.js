import { useState, useEffect } from 'react'

export function useCountdown(targetTime) {
  const [timeLeft, setTimeLeft] = useState(null)

  useEffect(() => {
    if (!targetTime) return

    const calculate = () => {
      const diff = new Date(targetTime).getTime() - Date.now()
      if (diff <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0, total: 0 })
        return
      }
      const hours = Math.floor(diff / 3600000)
      const minutes = Math.floor((diff % 3600000) / 60000)
      const seconds = Math.floor((diff % 60000) / 1000)
      setTimeLeft({ hours, minutes, seconds, total: diff })
    }

    calculate()
    const timer = setInterval(calculate, 1000)
    return () => clearInterval(timer)
  }, [targetTime])

  return timeLeft
}
