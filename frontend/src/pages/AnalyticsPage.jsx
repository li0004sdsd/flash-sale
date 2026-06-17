import { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, Legend, PieChart, Pie, Cell,
} from 'recharts'
import client from '../api/client'

const COLORS = ['#e94560', '#22c55e', '#f59e0b', '#3b82f6', '#8b5cf6']

function StatCard({ label, value, color = '#fff' }) {
  return (
    <div style={{
      background: '#16213e',
      borderRadius: 8,
      padding: '16px 20px',
      flex: 1,
      minWidth: 140,
    }}>
      <div style={{ color: '#888', fontSize: 12, marginBottom: 6 }}>{label}</div>
      <div style={{ color, fontSize: 22, fontWeight: 700 }}>{value}</div>
    </div>
  )
}

export default function AnalyticsPage() {
  const [overview, setOverview] = useState([])
  const [selectedSaleId, setSelectedSaleId] = useState(null)
  const [saleDetail, setSaleDetail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [detailLoading, setDetailLoading] = useState(false)

  useEffect(() => {
    client.get('/analytics/overview/')
      .then(res => {
        setOverview(res.data)
        if (res.data.length > 0) setSelectedSaleId(res.data[0].sale_id)
      })
      .catch(() => setOverview([]))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!selectedSaleId) return
    setDetailLoading(true)
    client.get(`/analytics/sales/${selectedSaleId}/`)
      .then(res => setSaleDetail(res.data))
      .catch(() => setSaleDetail(null))
      .finally(() => setDetailLoading(false))
  }, [selectedSaleId])

  const totalRevenue = overview.reduce((sum, s) => sum + s.total_revenue, 0)
  const totalSold = overview.reduce((sum, s) => sum + s.total_sold, 0)
  const avgSellThrough = overview.length > 0
    ? (overview.reduce((sum, s) => sum + s.sell_through_rate, 0) / overview.length).toFixed(1)
    : 0

  const sellThroughData = overview.map(s => ({
    name: s.product_name.length > 12 ? s.product_name.slice(0, 12) + '...' : s.product_name,
    rate: s.sell_through_rate,
    revenue: s.total_revenue,
  }))

  const pieData = overview.filter(s => s.total_revenue > 0).map(s => ({
    name: s.product_name,
    value: s.total_revenue,
  }))

  return (
    <div style={{ background: '#0f0f1a', minHeight: '100vh', padding: '32px 24px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <h1 style={{ color: '#fff', marginBottom: 8 }}>Analytics</h1>
        <p style={{ color: '#888', marginBottom: 24 }}>Flash sale performance overview</p>

        {loading ? (
          <div style={{ color: '#888', textAlign: 'center', padding: 80 }}>Loading...</div>
        ) : (
          <>
            <div style={{ display: 'flex', gap: 16, marginBottom: 32, flexWrap: 'wrap' }}>
              <StatCard label="Total Revenue" value={`¥${totalRevenue.toFixed(2)}`} color="#22c55e" />
              <StatCard label="Total Units Sold" value={totalSold} color="#e94560" />
              <StatCard label="Avg Sell-Through" value={`${avgSellThrough}%`} color="#f59e0b" />
              <StatCard label="Total Campaigns" value={overview.length} color="#3b82f6" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 32 }}>
              <div style={{ background: '#16213e', borderRadius: 12, padding: 20 }}>
                <h3 style={{ color: '#fff', marginBottom: 16, fontSize: 15 }}>Sell-Through Rate by Campaign</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={sellThroughData}>
                    <XAxis dataKey="name" tick={{ fill: '#888', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#888', fontSize: 11 }} domain={[0, 100]} unit="%" />
                    <Tooltip
                      contentStyle={{ background: '#0f3460', border: 'none', color: '#fff' }}
                      formatter={(v) => [`${v}%`, 'Sell-Through']}
                    />
                    <Bar dataKey="rate" fill="#e94560" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div style={{ background: '#16213e', borderRadius: 12, padding: 20 }}>
                <h3 style={{ color: '#fff', marginBottom: 16, fontSize: 15 }}>Revenue Distribution</h3>
                {pieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name.slice(0, 8)} ${(percent * 100).toFixed(0)}%`}>
                        {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip
                        contentStyle={{ background: '#0f3460', border: 'none', color: '#fff' }}
                        formatter={(v) => [`¥${v.toFixed(2)}`, 'Revenue']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ color: '#888', textAlign: 'center', padding: 40 }}>No revenue data yet</div>
                )}
              </div>
            </div>

            <div style={{ background: '#16213e', borderRadius: 12, padding: 20, marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ color: '#fff', fontSize: 15 }}>Campaign Detail</h3>
                <select
                  value={selectedSaleId || ''}
                  onChange={e => setSelectedSaleId(Number(e.target.value))}
                  style={{
                    background: '#0f3460',
                    border: '1px solid #1a4080',
                    color: '#fff',
                    padding: '6px 12px',
                    borderRadius: 4,
                    fontSize: 13,
                  }}
                >
                  {overview.map(s => (
                    <option key={s.sale_id} value={s.sale_id}>{s.product_name}</option>
                  ))}
                </select>
              </div>

              {detailLoading ? (
                <div style={{ color: '#888', textAlign: 'center', padding: 40 }}>Loading...</div>
              ) : saleDetail ? (
                <>
                  <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
                    <StatCard label="Sell-Through" value={`${saleDetail.sell_through_rate}%`} color="#e94560" />
                    <StatCard label="Revenue" value={`¥${saleDetail.total_revenue.toFixed(2)}`} color="#22c55e" />
                    <StatCard label="Orders" value={saleDetail.total_orders} color="#3b82f6" />
                    <StatCard label="Velocity (units/hr)" value={saleDetail.inventory_velocity} color="#f59e0b" />
                    <StatCard label="Peak Hour" value={saleDetail.peak_purchase_hour || 'N/A'} color="#8b5cf6" />
                  </div>

                  {saleDetail.hourly_breakdown && saleDetail.hourly_breakdown.length > 0 && (
                    <div>
                      <h4 style={{ color: '#aaa', marginBottom: 12, fontSize: 13 }}>Hourly Purchase Activity</h4>
                      <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={saleDetail.hourly_breakdown}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1a4080" />
                          <XAxis dataKey="hour" tick={{ fill: '#888', fontSize: 10 }} />
                          <YAxis yAxisId="left" tick={{ fill: '#888', fontSize: 10 }} />
                          <YAxis yAxisId="right" orientation="right" tick={{ fill: '#888', fontSize: 10 }} />
                          <Tooltip contentStyle={{ background: '#0f3460', border: 'none', color: '#fff' }} />
                          <Legend wrapperStyle={{ color: '#888', fontSize: 12 }} />
                          <Line yAxisId="left" type="monotone" dataKey="orders" stroke="#e94560" dot={false} name="Orders" />
                          <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#22c55e" dot={false} name="Revenue (¥)" />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </>
              ) : (
                <div style={{ color: '#888', textAlign: 'center', padding: 40 }}>No detail available</div>
              )}
            </div>

            <div style={{ background: '#16213e', borderRadius: 12, padding: 20 }}>
              <h3 style={{ color: '#fff', marginBottom: 16, fontSize: 15 }}>All Campaigns</h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ color: '#888', borderBottom: '1px solid #1a4080' }}>
                      <th style={{ padding: '8px 12px', textAlign: 'left' }}>Product</th>
                      <th style={{ padding: '8px 12px', textAlign: 'left' }}>Status</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right' }}>Discount</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right' }}>Sold / Total</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right' }}>Sell-Through</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right' }}>Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overview.map((s, i) => (
                      <tr
                        key={s.sale_id}
                        style={{
                          color: '#ccc',
                          borderBottom: '1px solid #0f3460',
                          cursor: 'pointer',
                          background: selectedSaleId === s.sale_id ? '#0f3460' : 'transparent',
                        }}
                        onClick={() => setSelectedSaleId(s.sale_id)}
                      >
                        <td style={{ padding: '10px 12px' }}>{s.product_name}</td>
                        <td style={{ padding: '10px 12px' }}>
                          <span style={{
                            background: { active: '#22c55e', upcoming: '#f59e0b', ended: '#6b7280' }[s.status],
                            color: '#fff',
                            fontSize: 10,
                            padding: '2px 8px',
                            borderRadius: 20,
                          }}>
                            {s.status}
                          </span>
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', color: '#e94560' }}>{s.discount_percent}%</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>{s.total_sold} / {s.stock_limit}</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>{s.sell_through_rate}%</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', color: '#22c55e' }}>¥{s.total_revenue.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
