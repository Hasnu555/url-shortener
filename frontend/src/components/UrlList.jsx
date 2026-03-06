import { useState, useEffect } from 'react'
import './UrlList.css'

function UrlList() {
  const [urls, setUrls] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchUrls()
  }, [])

  const fetchUrls = async () => {
    try {
      // Note: You'll need to create this endpoint in the backend
      const response = await fetch('/api/urls')
      
      if (!response.ok) {
        throw new Error('Failed to fetch URLs')
      }

      const data = await response.json()
      setUrls(data.urls || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const filteredUrls = urls.filter(url => 
    url.original_url.toLowerCase().includes(searchTerm.toLowerCase()) ||
    url.short_code.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleCopy = async (shortUrl) => {
    try {
      await navigator.clipboard.writeText(shortUrl)
      alert('Copied to clipboard!')
    } catch (err) {
      alert('Failed to copy')
    }
  }

  const isExpired = (expiresAt) => {
    if (!expiresAt) return false
    return new Date(expiresAt) < new Date()
  }

  if (loading) {
    return (
      <div className="url-list">
        <div className="loading">
          <div className="spinner-large"></div>
          <p>Loading your URLs...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="url-list">
        <div className="error-state">
          <span className="error-icon">⚠️</span>
          <h3>Oops! Something went wrong</h3>
          <p>{error}</p>
          <button onClick={fetchUrls} className="retry-btn">Try Again</button>
        </div>
      </div>
    )
  }

  return (
    <div className="url-list">
      <div className="list-header">
        <h2>Your Shortened URLs</h2>
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search URLs or codes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {filteredUrls.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">📭</span>
          <h3>No URLs Found</h3>
          <p>{searchTerm ? 'Try a different search term' : 'Start by creating your first short URL!'}</p>
        </div>
      ) : (
        <div className="urls-grid">
          {filteredUrls.map((url) => (
            <div key={url.id} className={`url-card ${isExpired(url.expires_at) ? 'expired' : ''}`}>
              {isExpired(url.expires_at) && (
                <div className="expired-badge">Expired</div>
              )}
              
              <div className="url-card-header">
                <div className="short-code-badge">
                  {url.short_code}
                </div>
                <button
                  onClick={() => handleCopy(`${window.location.origin}/${url.short_code}`)}
                  className="icon-btn"
                  title="Copy short URL"
                >
                  📋
                </button>
              </div>

              <div className="url-card-body">
                <div className="url-info">
                  <span className="label">Original URL:</span>
                  <a
                    href={url.original_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="original-url"
                  >
                    {url.original_url}
                  </a>
                </div>

                <div className="url-stats">
                  <div className="stat">
                    <span className="stat-icon">👆</span>
                    <span className="stat-value">{url.click_count || 0}</span>
                    <span className="stat-label">Clicks</span>
                  </div>
                  <div className="stat">
                    <span className="stat-icon">📅</span>
                    <span className="stat-value">
                      {new Date(url.created_at).toLocaleDateString()}
                    </span>
                    <span className="stat-label">Created</span>
                  </div>
                  {url.expires_at && (
                    <div className="stat">
                      <span className="stat-icon">⏰</span>
                      <span className="stat-value">
                        {new Date(url.expires_at).toLocaleDateString()}
                      </span>
                      <span className="stat-label">Expires</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="list-footer">
        <p>Total URLs: <strong>{filteredUrls.length}</strong></p>
      </div>
    </div>
  )
}

export default UrlList
