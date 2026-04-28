# 🔗 Distributed URL Shortener

A production-grade URL shortener built with **Node.js**, **Express**, and **Redis** — using **Consistent Hashing** to distribute URLs across multiple Redis nodes.

> Built to understand how companies like Amazon, Netflix and Twitter scale their distributed cache.

---

## 🧠 What Makes This Different

Most URL shorteners use a single database. This one distributes storage across **3 Redis nodes** using a custom **Hash Ring algorithm**.

```
Normal URL Shortener          This Project
─────────────────────         ──────────────────────────
Single DB → bottleneck        3 Redis nodes → shared load
Node fails → app breaks       Node fails → only ~1/3 affected
Can't scale horizontally      Add nodes anytime, minimal remapping
```

---

## ⚙️ How Consistent Hashing Works

```
          node-1 (6379)
         /              \
    hello                \
       /                  \
   node-3 (6383)        node-2 (6382)
       \                  /
        \    abc1234      /
         \   xyz9999     /
          \             /
           ─────────────
```

1. Each Redis node is placed at **150 virtual points** on a circular ring using MD5
2. When a URL is shortened → shortCode is hashed → walks clockwise → finds owning node
3. When redirecting → same shortCode → same hash → same node → instant lookup
4. Remove a node → only that node's keys remap → everything else untouched ✅

---

## 🚀 Features

- **POST /api/shorten** → generates a 7-char short code, stores in correct Redis node
- **GET /api/:code** → finds correct node, fetches original URL, redirects with 301
- **GET /api/stats** → shows key distribution across all Redis nodes
- **Node failure demo** → proves only ~1/N keys remap on node removal
- **Auto expiry** → URLs expire after 24 hours via Redis TTL
- **Error handling** → try/catch on all routes, dead nodes don't crash the app

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Node.js + Express | REST API server |
| Redis (x3) | Distributed key-value storage |
| ioredis | Redis client for Node.js |
| nanoid | Generates unique 7-char short codes |
| md5 | Hashes keys for ring placement |
| Docker | Runs 3 isolated Redis instances |

---

## 📁 Project Structure

```
url-shortener/
├── src/
│   ├── server.js              # Express app entry point
│   ├── config/
│   │   └── redis.js           # 3 Redis clients + getClient() helper
│   ├── utils/
│   │   └── hashRing.js        # Consistent hashing implementation
│   └── routes/
│       └── urlRoutes.js       # API endpoints
├── demo.js                    # Node failure simulation
├── .env                       # Environment variables
├── docker-compose.yml         # 3 Redis containers
└── package.json
```

---

## 🏃 How to Run Locally

### Prerequisites
- Node.js v18+
- Docker Desktop

### Step 1 — Clone the repo
```bash
git clone https://github.com/yourusername/url-shortener.git
cd url-shortener
```

### Step 2 — Install dependencies
```bash
npm install
```

### Step 3 — Start Redis nodes
```bash
# Option A — Docker (recommended)
docker run -d --name redis-node-1 -p 6379:6379 redis/redis-stack-server:latest
docker run -d --name redis-node-2 -p 6382:6379 redis/redis-stack-server:latest
docker run -d --name redis-node-3 -p 6383:6379 redis/redis-stack-server:latest

# Option B — If you have Redis installed locally
redis-server --port 6379
redis-server --port 6382
redis-server --port 6383
```

### Step 4 — Configure environment
```bash
# .env
PORT=3000
BASE_URL=http://localhost:3000
REDIS_PORT_1=6379
REDIS_PORT_2=6382
REDIS_PORT_3=6383
TTL=86400
```

### Step 5 — Start the server
```bash
node src/server.js
```

Server running on `http://localhost:3000` 🚀

---

## 🧪 Testing the API

### Shorten a URL
```bash
curl -X POST http://localhost:3000/api/shorten \
  -H "Content-Type: application/json" \
  -d '{"originalUrl": "https://github.com"}'
```

Response:
```json
{
  "shortUrl": "http://localhost:3000/api/OSUlGgm",
  "shortCode": "OSUlGgm",
  "node": "node-1"
}
```

### Visit short URL
```bash
curl http://localhost:3000/api/OSUlGgm
# → 301 redirect to https://github.com ✅
```

### Check node distribution
```bash
curl http://localhost:3000/api/stats
```

---

## 🔥 Node Failure Demo

Run the demo script to see consistent hashing in action:

```bash
node demo.js
```

Output:
```
--- BEFORE node removal ---
google.com    → node-1
facebook.com  → node-2
github.com    → node-3
...

--- AFTER removing node-2 ---
google.com    → node-1  ✅ same
facebook.com  → node-1  🔄 REMAPPED
github.com    → node-3  ✅ same
...

1/10 keys remapped!
Only node-2 keys moved — rest untouched! 💡
```

---

## 📊 Visualizing with RedisInsight

1. Run RedisInsight:
```bash
docker run -d --name redisinsight -p 8001:5540 redis/redisinsight:latest
```

2. Open `http://localhost:8001`

3. Add all 3 nodes:
```
redis://host.docker.internal:6379
redis://host.docker.internal:6382
redis://host.docker.internal:6383
```

4. Shorten a few URLs and watch keys appear on different nodes in real time! 👀

---

## 💡 Key Learnings

**Consistent Hashing vs Modulo Hashing**
```
Modulo (key % N):
  Add/remove node → ALL keys remap → every short URL breaks 😱

Consistent Hashing:
  Add/remove node → only ~1/N keys remap → rest untouched ✅
```

**Why Redis over a regular DB**
- Sub-millisecond lookups — perfect for URL redirects
- Native TTL — URLs auto-expire, no cron jobs needed
- Shared across multiple servers — unlike in-memory objects

**Virtual Nodes**
- Each server gets 150 points instead of 1
- Ensures even distribution within ~5% variance
- More virtual nodes = better distribution but more memory

---