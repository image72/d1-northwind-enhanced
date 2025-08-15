# Package.json Changes for Self-Hosting

## Add Dependencies

```bash
# For SQLite (recommended for simple deployments)
npm install better-sqlite3 dotenv

# OR for PostgreSQL (recommended for production)
npm install pg @types/pg dotenv

# Optional: For process management
npm install -g pm2
```

## Update Scripts Section

Add these scripts to your `package.json`:

```json
{
  "scripts": {
    "build": "react-router build",
    "start": "react-router-serve build/server/index.js",
    "dev": "react-router dev --port 3000",
    "db:migrate": "node scripts/migrate-db.js",
    "db:seed": "node scripts/seed-db.js",
    "db:reset": "npm run db:migrate && npm run db:seed",
    "deploy": "npm run build && pm2 restart northwind-app || pm2 start npm --name northwind-app -- start",
    "logs": "pm2 logs northwind-app",
    "stop": "pm2 stop northwind-app",
    "migrate:selfhost": "node scripts/migrate-to-selfhost.js"
  }
}
```

## Environment Variables

Create `.env` file:

```bash
# Database (choose one)
DATABASE_TYPE=sqlite
DATABASE_PATH=./data/northwind.db

# OR for PostgreSQL:
# DATABASE_TYPE=postgresql
# DATABASE_URL=postgresql://user:password@localhost:5432/northwind

# App settings
NODE_ENV=production
PORT=3000
SESSION_SECRET=your-super-secret-key-change-this
```

## Quick Migration Command

Run this to automatically update your code for self-hosting:

```bash
npm run migrate:selfhost
```

This will:
- Update all route files to use the database adapter
- Create migration scripts
- Generate .env.example
- Update auth-guard.ts

## Deployment Commands

```bash
# 1. Prepare database
npm run db:migrate
npm run db:seed

# 2. Build and deploy
npm run build
npm run deploy

# 3. Check logs
npm run logs
```