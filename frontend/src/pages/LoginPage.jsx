import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

const formStyle = {
  background: '#16213e',
  borderRadius: 12,
  padding: 32,
  width: 360,
  margin: '80px auto',
}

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

export default function LoginPage({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await onLogin(username, password)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ background: '#0f0f1a', minHeight: '100vh' }}>
      <form onSubmit={handleSubmit} style={formStyle}>
        <h2 style={{ color: '#fff', marginBottom: 24, textAlign: 'center' }}>Login</h2>
        <label style={{ color: '#888', fontSize: 13, display: 'block', marginBottom: 4 }}>Username</label>
        <input style={inputStyle} value={username} onChange={e => setUsername(e.target.value)} required autoFocus />
        <label style={{ color: '#888', fontSize: 13, display: 'block', marginBottom: 4 }}>Password</label>
        <input style={inputStyle} type="password" value={password} onChange={e => setPassword(e.target.value)} required />
        {error && <div style={{ color: '#e94560', fontSize: 13, marginBottom: 12 }}>{error}</div>}
        <button
          type="submit"
          disabled={loading}
          style={{
            background: '#e94560',
            color: '#fff',
            border: 'none',
            padding: '10px 0',
            borderRadius: 6,
            cursor: 'pointer',
            fontWeight: 700,
            width: '100%',
            fontSize: 15,
          }}
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
        <p style={{ color: '#888', fontSize: 13, textAlign: 'center', marginTop: 16 }}>
          No account? <Link to="/register" style={{ color: '#e94560' }}>Register</Link>
        </p>
      </form>
    </div>
  )
}
