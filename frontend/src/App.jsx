import { useState } from 'react'
import './App.css'
import UrlShortener from './components/UrlShortener'
import UrlList from './components/UrlList'
import Analytics from './components/Analytics'

function App() {
  const [activeTab, setActiveTab] = useState('shorten')
  const [refreshKey, setRefreshKey] = useState(0)

  const handleUrlCreated = () => {
    setRefreshKey(prev => prev + 1)
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1 className="logo">
            <span className="logo-icon">🔗</span>
            URL Shortener
          </h1>
          <p className="tagline">Fast, Simple, and Powerful</p>
        </div>
      </header>

      <nav className="tabs">
        <button 
          className={`tab ${activeTab === 'shorten' ? 'active' : ''}`}
          onClick={() => setActiveTab('shorten')}
        >
          Shorten URL
        </button>
        <button 
          className={`tab ${activeTab === 'list' ? 'active' : ''}`}
          onClick={() => setActiveTab('list')}
        >
          My URLs
        </button>
        <button 
          className={`tab ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          Analytics
        </button>
      </nav>

      <main className="main-content">
        {activeTab === 'shorten' && <UrlShortener onUrlCreated={handleUrlCreated} />}
        {activeTab === 'list' && <UrlList key={refreshKey} />}
        {activeTab === 'analytics' && <Analytics key={refreshKey} />}
      </main>

      <footer className="footer">
        <p>Built with React + Node.js + PostgreSQL + Redis</p>
        <p className="footer-links">
          <a href="https://github.com" target="_blank" rel="noopener noreferrer">GitHub</a>
          <span className="separator">•</span>
          <a href="#" onClick={(e) => { e.preventDefault(); setActiveTab('analytics'); }}>API Docs</a>
        </p>
      </footer>
    </div>
  )
}

export default App
