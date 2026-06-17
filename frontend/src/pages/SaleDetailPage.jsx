import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import client from '../api/client'
import CountdownTimer from '../components/CountdownTimer'
import PurchaseForm from '../components/PurchaseForm'

const STATUS_COLORS = {
  active: '#22c55e',
  upcoming: '#f59e0b',
  ended: '#6b7280',
}

export default function SaleDetailPage({ user }) {
  const { id } = useParams()
  const [sale, setSale] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchSale = () => {
    client.get(`/sales/${id}/`)
      .then(res => setSale(res.data))
      .catch(() => setSale(null))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchSale()
  }, [id])

  if (loading) return <div style={{ background: '#0f0f1a', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888' }}>Loading...</div>
  if (!sale) return <div style={{ background: '#0f0f1a', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#e94560' }}>Sale not found.</div>

  const stockPct = sale.stock_limit > 0
    ? Math.round(((sale.stock_limit - sale.stock_remaining) / sale.stock_limit) * 100)
    : 0

  return (
    <div style={{ background: '#0f0f1a', minHeight: '100vh', padding: '32px 24px' }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <div style={{ marginBottom: 24 }}>
          <span style={{
            background: STATUS_COLORS[sale.status],
            color: '#fff',
            fontSize: 12,
            padding: '3px 10px',
            borderRadius: 20,
            fontWeight: 600,
            textTransform: 'uppercase',
          }}>
            {sale.status}
          </span>
        </div>

        <h1 style={{ color: '#fff', marginBottom: 8, fontSize: 28 }}>{sale.product?.name}</h1>
        <p style={{ color: '#888', marginBottom: 24 }}>{sale.product?.description}</p>

        <div style={{ display: 'flex', gap: 24, alignItems: 'center', marginBottom: 24 }}>
          <div>
            <span style={{ color: '#888', fontSize: 14, textDecoration: 'line-through', marginRight: 8 }}>
              ¥{sale.product?.original_price}
            </span>
            <span style={{ color: '#22c55e', fontSize: 28, fontWeight: 700 }}>¥{sale.sale_price}</span>
          </div>
          <span style={{
            background: '#e94560',
            color: '#fff',
            padding: '4px 12px',
            borderRadius: 4,
            fontWeight: 700,
            fontSize: 18,
          }}>
            -{sale.discount_percent}%
          </span>
        </div>

        {sale.status === 'active' && (
          <div style={{ marginBottom: 24 }}>
            <CountdownTimer targetTime={sale.end_time} label="Sale ends in" />
          </div>
        )}
        {sale.status === 'upcoming' && (
          <div style={{ marginBottom: 24 }}>
            <CountdownTimer targetTime={sale.start_time} label="Sale starts in" color="#f59e0b" />
          </div>
        )}

        <div style={{ background: '#16213e', borderRadius: 8, padding: 20, marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: '#888', marginBottom: 8 }}>
            <span>{sale.sold_count} units sold</span>
            <span>{sale.stock_remaining} remaining of {sale.stock_limit}</span>
          </div>
          <div style={{ background: '#0f3460', borderRadius: 6, height: 10 }}>
            <div style={{
              background: '#e94560',
              height: 10,
              borderRadius: 6,
              width: `${stockPct}%`,
              transition: 'width 0.3s',
            }} />
          </div>
          <div style={{ color: '#e94560', fontSize: 13, marginTop: 6, textAlign: 'right' }}>
            {stockPct}% sold through
          </div>
        </div>

        {sale.status === 'active' && sale.stock_remaining > 0 && (
          <PurchaseForm sale={sale} user={user} onSuccess={fetchSale} />
        )}
        {sale.status === 'active' && sale.stock_remaining === 0 && (
          <div style={{ background: '#16213e', borderRadius: 8, padding: 20, textAlign: 'center', color: '#888' }}>
            Sold out!
          </div>
        )}
        {sale.status === 'ended' && (
          <div style={{ background: '#16213e', borderRadius: 8, padding: 20, textAlign: 'center', color: '#6b7280' }}>
            This sale has ended.
          </div>
        )}
        {sale.status === 'upcoming' && (
          <div style={{ background: '#16213e', borderRadius: 8, padding: 20, textAlign: 'center', color: '#f59e0b' }}>
            Sale not started yet. Come back soon!
          </div>
        )}
      </div>
    </div>
  )
}
