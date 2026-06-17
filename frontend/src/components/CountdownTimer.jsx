import { useCountdown } from '../hooks/useCountdown'

function pad(n) {
  return String(n).padStart(2, '0')
}

export default function CountdownTimer({ targetTime, label, color = '#e94560' }) {
  const timeLeft = useCountdown(targetTime)

  if (!timeLeft) return null

  if (timeLeft.total <= 0) {
    return <span style={{ color: '#888', fontSize: 13 }}>{label} ended</span>
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <span style={{ color: '#888', fontSize: 12 }}>{label}</span>
      <span style={{
        fontFamily: 'monospace',
        fontSize: 18,
        fontWeight: 700,
        color,
        background: '#1a1a2e',
        padding: '2px 8px',
        borderRadius: 4,
      }}>
        {pad(timeLeft.hours)}:{pad(timeLeft.minutes)}:{pad(timeLeft.seconds)}
      </span>
    </div>
  )
}
