import { useState } from 'react'
import './UrlShortener.css'

function UrlShortener({ onUrlCreated }) {
  const [url, setUrl] = useState('')
  const [expiresInHours, setExpiresInHours] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)
    setCopied(false)

    try {
      const payload = { url }
      if (expiresInHours) {
        payload.expiresInHours = parseInt(expiresInHours)
      }

      const response = await fetch('/api/shorten', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to shorten URL')
      }

      const data = await response.json()
      setResult(data)
      setUrl('')
      setExpiresInHours('')
      if (onUrlCreated) onUrlCreated()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.shortUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      alert('Failed to copy to clipboard')
    }
  }

  return (
    <div className="url-shortener">
      <h2>Shorten Your URL</h2>
      <form onSubmit={handleSubmit} className="shorten-form">
        <div className="form-group">
          <label htmlFor="url">Enter Long URL</label>
          <input
            type="url"
            id="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/very/long/url"
            required
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="expires">Expires In (hours) - Optional</label>
          <input
            type="number"
            id="expires"
            value={expiresInHours}
            onChange={(e) => setExpiresInHours(e.target.value)}
            placeholder="Leave empty for permanent link"
            min="1"
            disabled={loading}
          />
        </div>

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner"></span>
              Shortening...
            </>
          ) : (
            <>
              <span>🚀</span>
              Shorten URL
            </>
          )}
        </button>
      </form>

      {error && (
        <div className="alert alert-error">
          <span className="alert-icon">⚠️</span>
          {error}
        </div>
      )}

      {result && (
        <div className="result">
          <div className="result-header">
            <span className="success-icon">✅</span>
            <h3>Success! Your short URL is ready</h3>
          </div>
          
          <div className="short-url-display">
            <input
              type="text"
              value={result.shortUrl}
              readOnly
              className="short-url-input"
            />
            <button onClick={handleCopy} className="copy-btn">
              {copied ? '✓ Copied!' : '📋 Copy'}
            </button>
          </div>

          <div className="result-details">
            <div className="detail-item">
              <span className="detail-label">Short Code:</span>
              <code>{result.data.short_code}</code>
            </div>
            <div className="detail-item">
              <span className="detail-label">Original URL:</span>
              <a href={result.data.original_url} target="_blank" rel="noopener noreferrer" className="original-link">
                {result.data.original_url}
              </a>
            </div>
            {result.data.expires_at && (
              <div className="detail-item">
                <span className="detail-label">Expires:</span>
                <span>{new Date(result.data.expires_at).toLocaleString()}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default UrlShortener
