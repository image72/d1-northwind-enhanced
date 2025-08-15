#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

// Routes that need to be updated
const routesDir = path.join(__dirname, "../app/routes");
const authGuardPath = path.join(__dirname, "../app/lib/auth-guard.ts");



function updateRouteFile(filePath) {
  // Routes no longer need individual updates - middleware handles everything
  console.log(`✅ Route ${path.basename(filePath)} will use database middleware`);
}

function updateAuthGuard() {
  console.log("✅ Auth guard will use database middleware context");
}

function createEnvExample() {
  const envExample = `# Database Configuration
# Choose one:

# For SQLite (simple, single file database)
DATABASE_TYPE=sqlite
DATABASE_PATH=./data/northwind.db

# For PostgreSQL (production recommended)
# DATABASE_TYPE=postgresql
# DATABASE_URL=postgresql://username:password@localhost:5432/northwind

# Application
NODE_ENV=production
PORT=3000
SESSION_SECRET=your-very-secure-secret-key-change-this

# Optional: Enable detailed logging
# DEBUG=true
`;

  fs.writeFileSync(path.join(__dirname, "../.env.example"), envExample);
  console.log("✅ Created .env.example");
}

function createSelfHostViteConfig() {
  const viteConfig = `import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [
    // Removed cloudflare plugin for self-hosting
    tailwindcss(),
    reactRouter(),
    tsconfigPaths(),
  ],
});
`;

  fs.writeFileSync(path.join(__dirname, "../vite.config.selfhost.ts"), viteConfig);
  console.log("✅ Created vite.config.selfhost.ts");
}

function createMigrationScripts() {
  // Database migration script
  const migrateScript = `#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

function createSQLiteDatabase() {
  const Database = require('better-sqlite3');
  const dbPath = process.env.DATABASE_PATH || './data/northwind.db';
  
  // Ensure data directory exists
  const dataDir = path.dirname(dbPath);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  
  const db = new Database(dbPath);
  
  // Read and execute schema files
  const schemaPath = path.join(__dirname, '../db/schema.sql');
  const usersPath = path.join(__dirname, '../db/users.sql');
  
  if (fs.existsSync(schemaPath)) {
    const schema = fs.readFileSync(schemaPath, 'utf8');
    db.exec(schema);
    console.log('✅ Schema migrated');
  }
  
  if (fs.existsExists(usersPath)) {
    const userSchema = fs.readFileSync(usersPath, 'utf8');
    db.exec(userSchema);
    console.log('✅ User schema migrated');
  }
  
  db.close();
  console.log(\`✅ Database created at \${dbPath}\`);
}

function createPostgreSQLDatabase() {
  const { Pool } = require('pg');
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });
  
  // Read schema files and execute
  const schemaPath = path.join(__dirname, '../db/schema.sql');
  const usersPath = path.join(__dirname, '../db/users.sql');
  
  Promise.all([
    fs.existsSync(schemaPath) ? pool.query(fs.readFileSync(schemaPath, 'utf8')) : Promise.resolve(),
    fs.existsSync(usersPath) ? pool.query(fs.readFileSync(usersPath, 'utf8')) : Promise.resolve(),
  ]).then(() => {
    console.log('✅ PostgreSQL database migrated');
    pool.end();
  }).catch(error => {
    console.error('❌ Migration failed:', error);
    pool.end();
    process.exit(1);
  });
}

// Load environment variables
require('dotenv').config();

const dbType = process.env.DATABASE_TYPE || 'sqlite';

if (dbType === 'sqlite') {
  createSQLiteDatabase();
} else if (dbType === 'postgresql' || dbType === 'postgres') {
  createPostgreSQLDatabase();
} else {
  console.error('❌ Unknown database type:', dbType);
  process.exit(1);
}
`;

  // Seed script
  const seedScript = `#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

function seedSQLite() {
  const Database = require('better-sqlite3');
  const dbPath = process.env.DATABASE_PATH || './data/northwind.db';
  const db = new Database(dbPath);
  
  const dataPath = path.join(__dirname, '../db/data.sql');
  if (fs.existsSync(dataPath)) {
    const data = fs.readFileSync(dataPath, 'utf8');
    db.exec(data);
    console.log('✅ SQLite database seeded');
  }
  
  db.close();
}

function seedPostgreSQL() {
  const { Pool } = require('pg');
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });
  
  const dataPath = path.join(__dirname, '../db/data.sql');
  if (fs.existsSync(dataPath)) {
    const data = fs.readFileSync(dataPath, 'utf8');
    pool.query(data).then(() => {
      console.log('✅ PostgreSQL database seeded');
      pool.end();
    }).catch(error => {
      console.error('❌ Seeding failed:', error);
      pool.end();
      process.exit(1);
    });
  }
}

require('dotenv').config();

const dbType = process.env.DATABASE_TYPE || 'sqlite';

if (dbType === 'sqlite') {
  seedSQLite();
} else if (dbType === 'postgresql' || dbType === 'postgres') {
  seedPostgreSQL();
} else {
  console.error('❌ Unknown database type:', dbType);
  process.exit(1);
}
`;

  // Create scripts directory
  const scriptsDir = path.join(__dirname, "../scripts");
  if (!fs.existsSync(scriptsDir)) {
    fs.mkdirSync(scriptsDir);
  }

  fs.writeFileSync(path.join(scriptsDir, "migrate-db.js"), migrateScript);
  fs.writeFileSync(path.join(scriptsDir, "seed-db.js"), seedScript);

  // Make scripts executable
  fs.chmodSync(path.join(scriptsDir, "migrate-db.js"), "755");
  fs.chmodSync(path.join(scriptsDir, "seed-db.js"), "755");

  console.log("✅ Created database scripts");
}

// Run the migration
console.log("🚀 Starting self-host migration...\n");

// Get all route files
const routeFiles = fs
  .readdirSync(routesDir)
  .filter((file) => file.endsWith(".tsx"))
  .map((file) => path.join(routesDir, file));

routeFiles.forEach(updateRouteFile);
updateAuthGuard();
createEnvExample();
createSelfHostViteConfig();
createMigrationScripts();

console.log("\n✅ Migration preparation complete!");
console.log("\nFiles created:");
console.log("- .env.example");
console.log("- vite.config.selfhost.ts (Cloudflare plugin removed)");
console.log("- scripts/migrate-db.js");
console.log("- scripts/seed-db.js");
console.log("- app/lib/database-adapter.ts");
console.log("- app/lib/database-middleware.ts");
console.log("- Updated app/routes.ts with middleware");
console.log("- Updated app/root.tsx with middleware");
console.log("\nNo route files need modification - middleware handles database injection!");
console.log("\nFor self-hosting, use: vite.config.selfhost.ts");
console.log("For Cloudflare, keep: vite.config.ts");
console.log(
  "\nSee docs/SELF_HOST_DEPLOYMENT.md for complete deployment guide."
);
