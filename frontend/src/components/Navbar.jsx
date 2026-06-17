import { Link, useNavigate } from 'react-router-dom'

export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate()

  const handleLogout = () => {
    onLogout()
    navigate('/login')
  }

  return (
    <nav style={{
      background: '#1a1a2e',
      color: '#fff',
      padding: '0 24px',
      height: 56,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <Link to="/" style={{ color: '#e94560', fontWeight: 700, fontSize: 20, textDecoration: 'none' }}>
          ⚡ FlashSale
        </Link>
        <Link to="/" style={{ color: '#ccc', textDecoration: 'none', fontSize: 14 }}>Sales</Link>
        {user && (
          <>
            <Link to="/create" style={{ color: '#ccc', textDecoration: 'none', fontSize: 14 }}>Create Sale</Link>
            <Link to="/analytics" style={{ color: '#ccc', textDecoration: 'none', fontSize: 14 }}>Analytics</Link>
          </>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {user ? (
          <>
            <span style={{ fontSize: 14, color: '#aaa' }}>{user.username}</span>
            <button
              onClick={handleLogout}
              style={{
                background: '#e94560',
                border: 'none',
                color: '#fff',
                padding: '6px 16px',
                borderRadius: 4,
                cursor: 'pointer',
                fontSize: 13,
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ color: '#ccc', textDecoration: 'none', fontSize: 14 }}>Login</Link>
            <Link to="/register" style={{ color: '#e94560', textDecoration: 'none', fontSize: 14 }}>Register</Link>
          </>
        )}
      </div>
    </nav>
  )
}
