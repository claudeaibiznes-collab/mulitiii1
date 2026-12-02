// Turso (libSQL) ulanishi. TURSO_DATABASE_URL bo'lmasa, lokal data.db fayli ishlatiladi.
const { createClient } = require('@libsql/client');
const path = require('path');

const client = createClient({
  url: process.env.TURSO_DATABASE_URL || 'file:' + (process.env.DB_PATH || path.join(__dirname, 'data.db')),
  authToken: process.env.TURSO_AUTH_TOKEN
});

const plain = r => ({ ...r });
// better-sqlite3 ga o'xshash interfeys, lekin barchasi async
const db = {
  prepare: sql => ({
    get: async (...a) => { const r = await client.execute({ sql, args: a }); return r.rows[0] ? plain(r.rows[0]) : undefined; },
    all: async (...a) => (await client.execute({ sql, args: a })).rows.map(plain),
    run: async (...a) => { const r = await client.execute({ sql, args: a }); return { lastInsertRowid: Number(r.lastInsertRowid), changes: r.rowsAffected }; }
  }),
  exec: sql => client.executeMultiple(sql)
};
module.exports = db;
