# D1 Northwind Enhanced Demo

Enhanced version of the Northwind Traders demo with modal system, self-hosting support, and authentication.

**Original Demo**: https://northwind.d1sql.com/

## What we use

- Cloudflare [Workers](https://workers.cloudflare.com/) for computing
- [D1](https://blog.cloudflare.com/introducing-d1/) for database
- [Wrangler](https://github.com/cloudflare/wrangler2) for building
- [Typescript](https://www.typescriptlang.org/) for better Javascript
- [Tailwind CSS](https://tailwindcss.com/) for the UI
- [React](https://reactjs.org/) for DOM interaction
- [React Router v7](https://reactrouter.com/home) for the React framework

## Get the demo running

Requirements:

- You need a Cloudflare Account
- You need to get D1 [enabled](https://www.cloudflare.com/en-gb/lp/d1/) for your account
- Please join our [developers Discord](https://discord.com/invite/cloudflaredev)
- Please install [nodejs](https://github.com/nvm-sh/nvm) (we're using v18.8.0), npm and [npx](https://www.npmjs.com/package/npx)

### Clone this repo

```
git clone https://github.com/cloudflare/d1-northwind
```

### Install packages

```
npm install
```

### Creating the database

```
npm run remote:new
```

Get the output database id and add it to worker/wrangler.jsonc

```
"d1_databases": [
    {
      "binding": "DB",
      "database_name": "northwind",
      "database_id": "..."
    }
  ]
```

### Importing the database

```
npm run remote:init
npm run remote:load
```

## React application

Northwind is a React application. The source code is in the [app folder](./src) folder.

To build a new version run:

```
npm run build
```

To run the dev server, run:

```
npm run dev
```

## Local development

This project supports local development:

```
npm run local:init -w worker
npm run local:load -w worker
npm run dev
```

This will start the application at `http://127.0.0.1:5173` with the database loaded with data.

Wrangler will persist a local SQLite compatible sql file which you can access to with other clients:

```
sqlite3 src/.wrangler/state/v3/d1/*/db.sqlite
.tables
```

## Deploying

Deploy to production when you're done.

```
npm run deploy
```

## D1 Session Management

This project uses `withSession("first-unconstrained")` for optimal read performance:

```typescript
const session = context.cloudflare.env.DB.withSession("first-unconstrained");
```

**Why "first-unconstrained"?**
- ✅ First query can use any replica (faster)
- ✅ Subsequent queries maintain consistency
- ✅ Perfect for read-heavy apps like Northwind

**Alternative**: Use `"first-primary"` for write operations that need immediate consistency.

## Enhanced Features

- **Modal System**: In-page detail views instead of navigation
- **Self-Hosting**: Deploy to Node.js with database middleware
- **Authentication**: User login/register system
- **Documentation**: Complete guides in `/docs` folder

## Self-Hosting

```bash
# Generate self-hosting setup
node scripts/migrate-to-selfhost.js

# See complete guide
docs/SELF_HOST_DEPLOYMENT.md
```

## SQL test
```shell
# Reset and reload data
npm run local:init && npm run local:load && npm run local:users

# Test any table
wrangler d1 execute northwind --local --command="SELECT COUNT(*) as total FROM Supplier"

# Test authentication
wrangler d1 execute northwind --local --command="SELECT * FROM User LIMIT 5"

# Check all tables
wrangler d1 execute northwind --local --command="SELECT name FROM sqlite_master WHERE type='table'"
```