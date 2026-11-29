import mysql from 'mysql2/promise';

// Connection pool singleton untuk MySQL (XAMPP / Laragon / Remote Cloud)
const globalForDb = globalThis as unknown as {
  mysqlPool: mysql.Pool | undefined;
};

export function getDbPool(): mysql.Pool {
  if (!globalForDb.mysqlPool) {
    globalForDb.mysqlPool = mysql.createPool({
      host: process.env.MYSQL_HOST || '127.0.0.1',
      port: Number(process.env.MYSQL_PORT) || 3306,
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD ?? '',
      database: process.env.MYSQL_DATABASE || 'senyap_kopi',
      waitForConnections: true,
      connectionLimit: 15,
      maxIdle: 15,
      idleTimeout: 30000,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
    });
  }
  return globalForDb.mysqlPool;
}

export async function query<T = any>(sql: string, params?: any[]): Promise<T> {
  const db = getDbPool();
  const [rows] = await db.query(sql, params);
  return rows as T;
}

export async function execute(sql: string, params?: any[]) {
  const db = getDbPool();
  const [result] = await db.execute(sql, params);
  return result;
}
