import { useState } from 'react'
import client from '../api/client'

export default function PurchaseForm({ sale, user, onSuccess }) {
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) {
      setError('Please login to purchase.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      await client.post('/purchases/', {
        flash_sale_id: sale.id,
        quantity,
      })
      setSuccess(true)
      onSuccess && onSuccess()
    } catch (err) {
      setError(err.response?.data?.detail || 'Purchase failed.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div style={{
        background: '#16213e',
        border: '1px solid #22c55e',
        borderRadius: 8,
        padding: 20,
        textAlign: 'center',
        color: '#22c55e',
      }}>
        Purchase successful!
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} style={{ background: '#16213e', borderRadius: 8, padding: 20 }}>
      <h4 style={{ color: '#fff', marginBottom: 16 }}>Buy Now</h4>
      <div style={{ marginBottom: 16 }}>
        <label style={{ color: '#888', fontSize: 13, display: 'block', marginBottom: 4 }}>Quantity</label>
        <input
          type="number"
          min={1}
          max={sale.stock_remaining}
          value={quantity}
          onChange={e => setQuantity(Number(e.target.value))}
          style={{
            background: '#0f3460',
            border: '1px solid #1a4080',
            color: '#fff',
            padding: '8px 12px',
            borderRadius: 4,
            width: '100%',
            boxSizing: 'border-box',
          }}
        />
      </div>
      <div style={{ color: '#22c55e', fontSize: 18, fontWeight: 700, marginBottom: 16 }}>
        Total: ¥{(sale.sale_price * quantity).toFixed(2)}
      </div>
      {error && <div style={{ color: '#e94560', fontSize: 13, marginBottom: 12 }}>{error}</div>}
      <button
        type="submit"
        disabled={loading || sale.stock_remaining === 0}
        style={{
          background: loading ? '#888' : '#e94560',
          color: '#fff',
          border: 'none',
          padding: '10px 24px',
          borderRadius: 6,
          cursor: loading ? 'not-allowed' : 'pointer',
          fontWeight: 700,
          width: '100%',
          fontSize: 15,
        }}
      >
        {loading ? 'Processing...' : 'Purchase'}
      </button>
    </form>
  )
}
