# Self-Host Deployment Guide

## Overview

This guide shows how to deploy your Cloudflare Workers + D1 project to a self-hosted environment using Node.js + SQLite/PostgreSQL. Thanks to the database middleware system, **no code changes are required** - your existing routes continue to work exactly as they do on Cloudflare.

## Key Benefits

✅ **Zero Code Changes**: Your routes continue using `context.cloudflare.env.DB` - middleware handles the rest  
✅ **Seamless Migration**: Database adapter provides 100% API compatibility with D1  
✅ **Clean Architecture**: Middleware pattern keeps database logic separate  
✅ **Type Safety**: Full TypeScript support maintained

## Required Setup

### 1. Database Options

**Option A: SQLite (Easiest)**

```bash
npm install better-sqlite3 dotenv
```

**Option B: PostgreSQL (Production)**

```bash
npm install pg @types/pg dotenv
```

### 2. Runtime Migration (Workers → Node.js)

Your app uses React Router v7 which supports Node.js deployment out of the box.

## Step-by-Step Migration

### Step 1: Run Migration Script

The migration script automatically sets up everything you need:

```bash
# Run the migration script
node scripts/migrate-to-selfhost.js
```

This creates:
- Database adapter (`app/lib/database-adapter.ts`)
- Database middleware (`app/lib/database-middleware.ts`) 
- Migration scripts (`scripts/migrate-db.js`, `scripts/seed-db.js`)
- Environment template (`.env.example`)
- Self-host Vite config (`vite.config.selfhost.ts`) - removes Cloudflare plugin
- Updates route configuration with middleware

- Database adapter (`app/lib/database-adapter.ts`)
- Database middleware (`app/lib/database-middleware.ts`)
- Migration scripts (`scripts/migrate-db.js`, `scripts/seed-db.js`)
- Environment template (`.env.example`)
- Updates route configuration with middleware

### Step 2: Install Database Dependencies

**For SQLite (Recommended for getting started):**

```bash
npm install better-sqlite3 dotenv
```

**For PostgreSQL (Production):**

```bash
npm install pg @types/pg dotenv
```

### Step 3: Configure Environment

Copy and configure your environment:

```bash
cp .env.example .env
```

**For SQLite:**

```bash
# .env
DATABASE_TYPE=sqlite
DATABASE_PATH=./data/northwind.db
NODE_ENV=production
PORT=3000
SESSION_SECRET=your-very-secure-secret-key-change-this
```

**For PostgreSQL:**

```bash
# .env
DATABASE_TYPE=postgresql
DATABASE_URL=postgresql://username:password@localhost:5432/northwind
NODE_ENV=production
PORT=3000
SESSION_SECRET=your-very-secure-secret-key-change-this
```

### Step 4: No Code Changes Required!

Your existing route code continues to work exactly as before:

```typescript
// This code works unchanged in both Cloudflare and self-hosted!
export async function loader({ context, request }: Route.LoaderArgs) {
  await requireAuth(request);
  const session = context.cloudflare.env.DB.withSession("first-unconstrained");

  const products = await session
    .prepare("SELECT * FROM Product LIMIT 10")
    .bind()
    .all();

  return { products };
}
```

The middleware automatically:

- ✅ Detects Cloudflare environment and passes through unchanged
- ✅ Injects database adapter in self-hosted environment
- ✅ Provides 100% API compatibility with D1's `.withSession()` method
- ✅ Handles both SQLite and PostgreSQL backends

### Step 5: Initialize Database

Run the generated migration and seed scripts:

```bash
# Create database and tables
npm run db:migrate

# Populate with sample data
npm run db:seed
```

### Step 6: Use Self-Host Vite Config

For self-hosting, use the generated Vite config that removes the Cloudflare plugin:

```bash
# For development
npx vite --config vite.config.selfhost.ts

# For build
npx vite build --config vite.config.selfhost.ts
```

Or rename the configs:
```bash
# Backup original Cloudflare config
mv vite.config.ts vite.config.cloudflare.ts

# Use self-host config as default
mv vite.config.selfhost.ts vite.config.ts
```

### Step 7: Update Package.json Scripts

Add these scripts to your `package.json`:

```json
{
  "scripts": {
    "build": "react-router build",
    "build:selfhost": "react-router build --config vite.config.selfhost.ts",
    "start": "react-router-serve build/server/index.js",
    "dev": "react-router dev --port 3000",
    "dev:selfhost": "react-router dev --config vite.config.selfhost.ts --port 3000",
    "db:migrate": "node scripts/migrate-db.js",
    "db:seed": "node scripts/seed-db.js"
  }
}
```

## Deployment to EC2

### Step 1: Prepare EC2 Instance

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 for process management
sudo npm install -g pm2

# Install Nginx for reverse proxy
sudo apt install nginx -y
```

### Step 2: Deploy Application

```bash
# Clone your repository
git clone https://github.com/your-username/your-repo.git
cd your-repo

# Install dependencies
npm install

# Create data directory
mkdir -p data

# Set up environment
cp .env.example .env
# Edit .env with your settings

# Migrate and seed database
npm run db:migrate
npm run db:seed

# Build application
npm run build

# Start with PM2
pm2 start npm --name "northwind-app" -- start
pm2 save
pm2 startup
```

### Step 3: Configure Nginx

```nginx
# /etc/nginx/sites-available/northwind
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/northwind /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Step 4: SSL with Let's Encrypt

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Get SSL certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

## Docker Deployment (Alternative)

**Dockerfile:**

```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

**docker-compose.yml:**

```yaml
version: "3.8"
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_PATH=/app/data/northwind.db
    volumes:
      - ./data:/app/data
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    restart: unless-stopped
```

## How the Middleware Works

The database middleware (`app/lib/database-middleware.ts`) automatically:

1. **Detects Environment**: Checks if `context.cloudflare.env.DB` exists
2. **Cloudflare**: Passes through unchanged - your D1 database works as normal
3. **Self-hosted**: Injects database adapter that mimics D1's exact API
4. **Compatibility**: Supports `.withSession()`, `.prepare()`, `.bind()`, `.first()`, `.all()`, `.run()`

```typescript
// The middleware makes this work in both environments:
const session = context.cloudflare.env.DB.withSession("first-unconstrained");
const result = await session.prepare("SELECT * FROM users").bind().all();
```

## Benefits of This Approach

✅ **Zero Code Changes**: Your existing routes work unchanged  
✅ **Full Control**: Complete control over your infrastructure  
✅ **Cost Effective**: No per-request charges  
✅ **Data Privacy**: Your data stays on your servers  
✅ **Easy Migration**: Run one script and you're ready  
✅ **Type Safety**: Full TypeScript support maintained  
✅ **Clean Architecture**: Middleware pattern keeps concerns separated

## Considerations

⚠️ **Maintenance**: You're responsible for updates and security  
⚠️ **Scaling**: Need to handle scaling manually  
⚠️ **Monitoring**: Set up your own monitoring and logging  
⚠️ **Backups**: Implement your own backup strategy

## Quick Start Summary

1. Run `node scripts/migrate-to-selfhost.js`
2. Install database dependencies (`better-sqlite3` or `pg`)
3. Configure `.env` file
4. Run `npm run db:migrate && npm run db:seed`
5. Deploy with `npm run build && npm start`

**That's it!** Your code continues to use `context.cloudflare.env.DB` exactly as before.
