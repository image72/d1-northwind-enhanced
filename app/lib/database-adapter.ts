// Database adapter to work with both Cloudflare D1 and traditional databases

interface DatabaseAdapter {
  prepare(sql: string): {
    bind(...params: any[]): {
      first(): Promise<any>;
      all(): Promise<any[]>;
      run(): Promise<{ success: boolean; meta: { changes: number } }>;
    };
  };
  withSession?(sessionType: string): DatabaseAdapter;
}

// Cloudflare D1 adapter (current)
export function createCloudflareAdapter(db: any): DatabaseAdapter {
  return {
    prepare: (sql: string) => ({
      bind: (...params: any[]) => ({
        first: () => db.prepare(sql).bind(...params).first(),
        all: () => db.prepare(sql).bind(...params).all(),
        run: () => db.prepare(sql).bind(...params).run()
      })
    }),
    withSession: (sessionType: string) => createCloudflareAdapter(db.withSession(sessionType))
  };
}

// SQLite adapter (for self-hosting)
export function createSQLiteAdapter(): DatabaseAdapter {
  const Database = require('better-sqlite3');
  const path = require('path');
  
  const dbPath = process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'northwind.db');
  const db = new Database(dbPath);
  
  return {
    prepare: (sql: string) => ({
      bind: (...params: any[]) => ({
        first: async () => {
          try {
            const stmt = db.prepare(sql);
            return stmt.get(...params) || null;
          } catch (error) {
            console.error('SQLite query error:', error);
            throw error;
          }
        },
        all: async () => {
          try {
            const stmt = db.prepare(sql);
            return stmt.all(...params);
          } catch (error) {
            console.error('SQLite query error:', error);
            throw error;
          }
        },
        run: async () => {
          try {
            const stmt = db.prepare(sql);
            const result = stmt.run(...params);
            return { 
              success: true, 
              meta: { changes: result.changes || 0 } 
            };
          } catch (error) {
            console.error('SQLite query error:', error);
            throw error;
          }
        }
      })
    }),
    withSession: (sessionType: string) => {
      // SQLite doesn't have sessions, so return the same adapter
      console.log(`SQLite: Ignoring session type "${sessionType}" (not supported)`);
      return createSQLiteAdapter();
    }
  };
}

// PostgreSQL adapter (for production self-hosting)
export function createPostgreSQLAdapter(): DatabaseAdapter {
  const { Pool } = require('pg');
  
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  });
  
  return {
    prepare: (sql: string) => ({
      bind: (...params: any[]) => ({
        first: async () => {
          try {
            const result = await pool.query(sql, params);
            return result.rows[0] || null;
          } catch (error) {
            console.error('PostgreSQL query error:', error);
            throw error;
          }
        },
        all: async () => {
          try {
            const result = await pool.query(sql, params);
            return result.rows;
          } catch (error) {
            console.error('PostgreSQL query error:', error);
            throw error;
          }
        },
        run: async () => {
          try {
            const result = await pool.query(sql, params);
            return { 
              success: true, 
              meta: { changes: result.rowCount || 0 } 
            };
          } catch (error) {
            console.error('PostgreSQL query error:', error);
            throw error;
          }
        }
      })
    }),
    withSession: (sessionType: string) => {
      // PostgreSQL doesn't have D1-style sessions, so return the same adapter
      console.log(`PostgreSQL: Ignoring session type "${sessionType}" (not supported)`);
      return createPostgreSQLAdapter();
    }
  };
}

// Factory function to create the right adapter
export function createDatabaseAdapter(context?: any): DatabaseAdapter {
  // If we have Cloudflare context, use D1
  if (context?.cloudflare?.env?.DB) {
    return createCloudflareAdapter(context.cloudflare.env.DB);
  }
  
  // For self-hosting, check environment
  const dbType = process.env.DATABASE_TYPE || 'sqlite';
  
  switch (dbType) {
    case 'postgresql':
    case 'postgres':
      return createPostgreSQLAdapter();
    case 'sqlite':
    default:
      return createSQLiteAdapter();
  }
}

// Helper function to get database in routes
export function getDatabase(context?: any): DatabaseAdapter {
  return createDatabaseAdapter(context);
}

