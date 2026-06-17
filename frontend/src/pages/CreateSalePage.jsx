import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import client from '../api/client'

const inputStyle = {
  background: '#0f3460',
  border: '1px solid #1a4080',
  color: '#fff',
  padding: '10px 14px',
  borderRadius: 6,
  width: '100%',
  boxSizing: 'border-box',
  fontSize: 14,
  marginBottom: 16,
}

const labelStyle = {
  color: '#888',
  fontSize: 13,
  display: 'block',
  marginBottom: 4,
}

export default function CreateSalePage() {
  const [products, setProducts] = useState([])
  const [productId, setProductId] = useState('')
  const [discount, setDiscount] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [stockLimit, setStockLimit] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showCreateProduct, setShowCreateProduct] = useState(false)
  const [newProductName, setNewProductName] = useState('')
  const [newProductDesc, setNewProductDesc] = useState('')
  const [newProductPrice, setNewProductPrice] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    client.get('/products/').then(res => setProducts(res.data))
  }, [])

  const handleCreateProduct = async (e) => {
    e.preventDefault()
    try {
      const res = await client.post('/products/', {
        name: newProductName,
        description: newProductDesc,
        original_price: parseFloat(newProductPrice),
      })
      setProducts(prev => [res.data, ...prev])
      setProductId(String(res.data.id))
      setShowCreateProduct(false)
      setNewProductName('')
      setNewProductDesc('')
      setNewProductPrice('')
    } catch (err) {
      setError('Failed to create product.')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await client.post('/sales/', {
        product_id: parseInt(productId),
        discount_percent: parseFloat(discount),
        start_time: new Date(startTime).toISOString(),
        end_time: new Date(endTime).toISOString(),
        stock_limit: parseInt(stockLimit),
      })
      navigate(`/sales/${res.data.id}`)
    } catch (err) {
      const data = err.response?.data
      if (data) {
        const msg = Object.values(data).flat().join(' ')
        setError(msg)
      } else {
        setError('Failed to create sale.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ background: '#0f0f1a', minHeight: '100vh', padding: '32px 24px' }}>
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        <h1 style={{ color: '#fff', marginBottom: 8 }}>Create Flash Sale</h1>
        <p style={{ color: '#888', marginBottom: 24 }}>Set up a new limited-time promotion</p>

        {showCreateProduct ? (
          <form onSubmit={handleCreateProduct} style={{ background: '#16213e', borderRadius: 12, padding: 24, marginBottom: 24 }}>
            <h3 style={{ color: '#fff', marginBottom: 16 }}>New Product</h3>
            <label style={labelStyle}>Product Name</label>
            <input style={inputStyle} value={newProductName} onChange={e => setNewProductName(e.target.value)} required />
            <label style={labelStyle}>Description</label>
            <input style={inputStyle} value={newProductDesc} onChange={e => setNewProductDesc(e.target.value)} />
            <label style={labelStyle}>Original Price (¥)</label>
            <input style={inputStyle} type="number" step="0.01" value={newProductPrice} onChange={e => setNewProductPrice(e.target.value)} required />
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" style={{ background: '#22c55e', color: '#fff', border: 'none', padding: '8px 20px', borderRadius: 6, cursor: 'pointer', flex: 1 }}>Save Product</button>
              <button type="button" onClick={() => setShowCreateProduct(false)} style={{ background: '#6b7280', color: '#fff', border: 'none', padding: '8px 20px', borderRadius: 6, cursor: 'pointer', flex: 1 }}>Cancel</button>
            </div>
          </form>
        ) : null}

        <form onSubmit={handleSubmit} style={{ background: '#16213e', borderRadius: 12, padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <label style={labelStyle}>Product</label>
            <button type="button" onClick={() => setShowCreateProduct(true)} style={{ background: 'none', border: 'none', color: '#e94560', cursor: 'pointer', fontSize: 12 }}>+ New Product</button>
          </div>
          <select
            value={productId}
            onChange={e => setProductId(e.target.value)}
            required
            style={{ ...inputStyle, color: productId ? '#fff' : '#888' }}
          >
            <option value="">Select a product</option>
            {products.map(p => (
              <option key={p.id} value={p.id}>{p.name} (¥{p.original_price})</option>
            ))}
          </select>

          <label style={labelStyle}>Discount (%)</label>
          <input
            style={inputStyle}
            type="number"
            min="1"
            max="99"
            step="0.01"
            placeholder="e.g. 30"
            value={discount}
            onChange={e => setDiscount(e.target.value)}
            required
          />

          <label style={labelStyle}>Start Time</label>
          <input
            style={inputStyle}
            type="datetime-local"
            value={startTime}
            onChange={e => setStartTime(e.target.value)}
            required
          />

          <label style={labelStyle}>End Time</label>
          <input
            style={inputStyle}
            type="datetime-local"
            value={endTime}
            onChange={e => setEndTime(e.target.value)}
            required
          />

          <label style={labelStyle}>Stock Limit</label>
          <input
            style={inputStyle}
            type="number"
            min="1"
            placeholder="e.g. 100"
            value={stockLimit}
            onChange={e => setStockLimit(e.target.value)}
            required
          />

          {error && <div style={{ color: '#e94560', fontSize: 13, marginBottom: 12 }}>{error}</div>}

          <button
            type="submit"
            disabled={loading}
            style={{
              background: loading ? '#888' : '#e94560',
              color: '#fff',
              border: 'none',
              padding: '10px 0',
              borderRadius: 6,
              cursor: loading ? 'not-allowed' : 'pointer',
              fontWeight: 700,
              width: '100%',
              fontSize: 15,
            }}
          >
            {loading ? 'Creating...' : 'Create Flash Sale'}
          </button>
        </form>
      </div>
    </div>
  )
}
