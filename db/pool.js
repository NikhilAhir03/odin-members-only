const { Pool } = require("pg");

// DATABASE_URL looks like postgresql://user:password@localhost:5432/members_only
module.exports = new Pool({
  connectionString: process.env.DATABASE_URL,
});
