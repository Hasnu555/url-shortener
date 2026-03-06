# URL Shortener - Docker Deploy Guide

## Architecture

```
User Request (Port 80)
        ↓
    Nginx (Reverse Proxy)
        ↓
  Node.js Backend (Port 3000)
        ↓
    ┌───┴───┐
    ↓       ↓
  Redis   PostgreSQL
(Cache)  (Database)
```

## Services

### 1. Nginx (url_shortener_nginx)
- **Port**: 80
- **Purpose**: Reverse proxy and load balancer
- **Routes**:
  - `/api/*` → Backend API
  - `/health` → Health check
  - `/:shortCode` → URL redirects

### 2. Backend (url_shortener_backend)
- **Port**: 3000 (internal)
- **Technology**: Node.js + Express
- **Features**:
  - URL shortening with nanoid
  - Redis caching (1 hour TTL)
  - Click analytics
  - Expiring links
  - Rate limiting (100 req/min)
  - **Dependencies**: Waits for PostgreSQL health check

### 3. PostgreSQL (url_shortener_postgres)
- **Port**: 5432
- **Version**: 15-alpine
- **Database**: url_shortener
- **Features**:
  - Health check enabled
  - Auto-initialization with init.sql
  - Persistent volume

### 4. Redis (url_shortener_redis)
- **Port**: 6379
- **Version**: 7-alpine
- **Purpose**: URL caching
- **Persistent volume**: redis_data

## Quick Start

### Start All Services
\`\`\`bash
docker-compose up -d
\`\`\`

### Stop All Services
\`\`\`bash
docker-compose down
\`\`\`

### View Logs
\`\`\`bash
# All services
docker-compose logs -f

# Specific service
docker logs url_shortener_backend
docker logs url_shortener_nginx
docker logs url_shortener_postgres
docker logs url_shortener_redis
\`\`\`

### Check Service Status
\`\`\`bash
docker ps --filter "name=url_shortener"
\`\`\`

### Rebuild After Code Changes
\`\`\`bash
docker-compose build backend
docker-compose up -d
\`\`\`

## API Usage

### Create Short URL
\`\`\`bash
curl -X POST http://localhost/api/shorten \\
  -H "Content-Type: application/json" \\
  -d '{"url": "https://example.com", "expiresInHours": 24}'
\`\`\`

### Use Short URL
\`\`\`bash
curl -L http://localhost/{shortCode}
\`\`\`

### Health Check
\`\`\`bash
curl http://localhost/health
\`\`\`

## Environment Variables

All configured in docker-compose.yml:
- `PORT`: 3000
- `NODE_ENV`: production
- `DB_HOST`: postgres
- `DB_PASSWORD`: postgres
- `REDIS_URL`: redis://redis:6379
- `RATE_LIMIT_MAX_REQUESTS`: 100
- `RATE_LIMIT_WINDOW_MS`: 60000

## Volumes

- `backend_postgres_data`: PostgreSQL database
- `backend_redis_data`: Redis cache

## Network

All services run on `url_shortener_network` bridge network.

## Troubleshooting

### Backend can't connect to database
\`\`\`bash
# Check PostgreSQL health
docker logs url_shortener_postgres

# Restart backend after PostgreSQL is ready
docker restart url_shortener_backend
\`\`\`

### Clear all data and restart fresh
\`\`\`bash
docker-compose down -v
docker-compose up -d
\`\`\`

### Check Nginx routing
\`\`\`bash
docker logs url_shortener_nginx
\`\`\`
