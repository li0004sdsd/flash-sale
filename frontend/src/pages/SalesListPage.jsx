import { useEffect, useState } from 'react'
import client from '../api/client'
import SaleCard from '../components/SaleCard'

export default function SalesListPage() {
  const [sales, setSales] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    client.get('/sales/')
      .then(res => setSales(res.data))
      .catch(() => setSales([]))
      .finally(() => setLoading(false))
  }, [])

  const filtered = filter === 'all' ? sales : sales.filter(s => s.status === filter)

  return (
    <div style={{ background: '#0f0f1a', minHeight: '100vh', padding: '32px 24px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <h1 style={{ color: '#fff', marginBottom: 8 }}>Flash Sales</h1>
        <p style={{ color: '#888', marginBottom: 24 }}>Limited-time deals on selected products</p>

        <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
          {['all', 'active', 'upcoming', 'ended'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                background: filter === f ? '#e94560' : '#16213e',
                color: '#fff',
                border: 'none',
                padding: '6px 16px',
                borderRadius: 20,
                cursor: 'pointer',
                fontSize: 13,
                textTransform: 'capitalize',
              }}
            >
              {f}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ color: '#888', textAlign: 'center', padding: 80 }}>Loading...</div>
        ) : filtered.length === 0 ? (
          <div style={{ color: '#888', textAlign: 'center', padding: 80 }}>No sales found.</div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 20,
          }}>
            {filtered.map(sale => <SaleCard key={sale.id} sale={sale} />)}
          </div>
        )}
      </div>
    </div>
  )
}
