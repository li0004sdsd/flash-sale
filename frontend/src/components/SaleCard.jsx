import { useNavigate } from 'react-router-dom'
import CountdownTimer from './CountdownTimer'

const STATUS_COLORS = {
  active: '#22c55e',
  upcoming: '#f59e0b',
  ended: '#6b7280',
}

export default function SaleCard({ sale }) {
  const navigate = useNavigate()
  const stockPct = sale.stock_limit > 0
    ? Math.round(((sale.stock_limit - sale.stock_remaining) / sale.stock_limit) * 100)
    : 0

  return (
    <div
      onClick={() => navigate(`/sales/${sale.id}`)}
      style={{
        background: '#16213e',
        borderRadius: 12,
        padding: 20,
        cursor: 'pointer',
        border: `1px solid ${STATUS_COLORS[sale.status]}33`,
        transition: 'transform 0.15s',
      }}
      onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
      onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{
          background: STATUS_COLORS[sale.status],
          color: '#fff',
          fontSize: 11,
          padding: '2px 8px',
          borderRadius: 20,
          fontWeight: 600,
          textTransform: 'uppercase',
        }}>
          {sale.status}
        </span>
        <span style={{ color: '#e94560', fontWeight: 700, fontSize: 18 }}>
          -{sale.discount_percent}%
        </span>
      </div>

      <h3 style={{ color: '#fff', margin: '8px 0 4px', fontSize: 16 }}>
        {sale.product?.name}
      </h3>

      <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
        <span style={{ color: '#888', fontSize: 13, textDecoration: 'line-through' }}>
          ¥{sale.product?.original_price}
        </span>
        <span style={{ color: '#22c55e', fontSize: 16, fontWeight: 700 }}>
          ¥{sale.sale_price}
        </span>
      </div>

      {sale.status === 'active' && (
        <CountdownTimer targetTime={sale.end_time} label="Ends in" />
      )}
      {sale.status === 'upcoming' && (
        <CountdownTimer targetTime={sale.start_time} label="Starts in" color="#f59e0b" />
      )}

      <div style={{ marginTop: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#888', marginBottom: 4 }}>
          <span>{sale.sold_count} sold</span>
          <span>{sale.stock_remaining} left</span>
        </div>
        <div style={{ background: '#0f3460', borderRadius: 4, height: 6 }}>
          <div style={{
            background: '#e94560',
            height: 6,
            borderRadius: 4,
            width: `${stockPct}%`,
            transition: 'width 0.3s',
          }} />
        </div>
      </div>
    </div>
  )
}
