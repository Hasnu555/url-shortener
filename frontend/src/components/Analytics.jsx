import { useState, useEffect } from 'react'
import './Analytics.css'

function Analytics() {
  const [stats, setStats] = useState(null)
  const [topUrls, setTopUrls] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      // Fetch all URLs to calculate analytics
      const response = await fetch('/api/urls')
      
      if (!response.ok) {
        throw new Error('Failed to fetch analytics')
      }

      const data = await response.json()
      const urls = data.urls || []

      // Calculate statistics
      const totalUrls = urls.length
      const totalClicks = urls.reduce((sum, url) => sum + (url.click_count || 0), 0)
      const activeUrls = urls.filter(url => !url.expires_at || new Date(url.expires_at) > new Date()).length
      const expiredUrls = urls.filter(url => url.expires_at && new Date(url.expires_at) < new Date()).length
      const avgClicksPerUrl = totalUrls > 0 ? (totalClicks / totalUrls).toFixed(2) : 0

      // Get top 5 URLs by clicks
      const sorted = [...urls].sort((a, b) => (b.click_count || 0) - (a.click_count || 0))
      const top = sorted.slice(0, 5)

      setStats({
        totalUrls,
        totalClicks,
        activeUrls,
        expiredUrls,
        avgClicksPerUrl
      })
      setTopUrls(top)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="analytics">
        <div className="loading">
          <div className="spinner-large"></div>
          <p>Loading analytics...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="analytics">
        <div className="error-state">
          <span className="error-icon">⚠️</span>
          <h3>Failed to Load Analytics</h3>
          <p>{error}</p>
          <button onClick={fetchAnalytics} className="retry-btn">Try Again</button>
        </div>
      </div>
    )
  }

  return (
    <div className="analytics">
      <h2>📊 Analytics Dashboard</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">🔗</div>
          <div className="stat-content">
            <div className="stat-number">{stats.totalUrls}</div>
            <div className="stat-label">Total URLs</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">👆</div>
          <div className="stat-content">
            <div className="stat-number">{stats.totalClicks}</div>
            <div className="stat-label">Total Clicks</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <div className="stat-number">{stats.activeUrls}</div>
            <div className="stat-label">Active URLs</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⏰</div>
          <div className="stat-content">
            <div className="stat-number">{stats.expiredUrls}</div>
            <div className="stat-label">Expired URLs</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div className="stat-content">
            <div className="stat-number">{stats.avgClicksPerUrl}</div>
            <div className="stat-label">Avg Clicks/URL</div>
          </div>
        </div>
      </div>

      {topUrls.length > 0 && (
        <div className="top-urls-section">
          <h3>🏆 Top 5 Most Clicked URLs</h3>
          <div className="top-urls-list">
            {topUrls.map((url, index) => (
              <div key={url.id} className="top-url-item">
                <div className="rank-badge">{index + 1}</div>
                <div className="url-details">
                  <div className="short-code">{url.short_code}</div>
                  <a
                    href={url.original_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="url-link"
                  >
                    {url.original_url}
                  </a>
                </div>
                <div className="click-count">
                  <span className="count-number">{url.click_count || 0}</span>
                  <span className="count-label">clicks</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="analytics-footer">
        <button onClick={fetchAnalytics} className="refresh-btn">
          🔄 Refresh Data
        </button>
      </div>
    </div>
  )
}

export default Analytics
