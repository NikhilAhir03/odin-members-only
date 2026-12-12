#! /usr/bin/env node

// Creates the tables (including the one for login sessions) and adds a few sample messages.
// Run it with: npm run db:setup
// or with a connection string: node db/populatedb.js postgresql://user:password@host:5432/dbname
const crypto = require("node:crypto");
const bcrypt = require("bcryptjs");
const { Client } = require("pg");

const CREATE_TABLES = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  username VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  is_member BOOLEAN NOT NULL DEFAULT FALSE,
  is_admin BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Usernames are email addresses and must be unique, whatever their capitalisation
CREATE UNIQUE INDEX IF NOT EXISTS users_username_unique ON users (LOWER(username));

-- Every message belongs to the user who wrote it
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  title VARCHAR(100) NOT NULL,
  text VARCHAR(2000) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE
);

-- Login sessions, used by connect-pg-simple
CREATE TABLE IF NOT EXISTS "session" (
  "sid" VARCHAR NOT NULL PRIMARY KEY,
  "sess" JSON NOT NULL,
  "expire" TIMESTAMP(6) NOT NULL
);

CREATE INDEX IF NOT EXISTS "IDX_session_expire" ON "session" ("expire");
`;

// The sample users get random passwords, so nobody can log in as them
const sampleMessages = [
  ["Ada", "Lovelace", "Welcome to the clubhouse", "Only members can see who wrote this. Can you guess?"],
  ["Alan", "Turing", "A riddle", "I can be cracked, made, told and played. What am I? (A joke!)"],
  ["Grace", "Hopper", "Tip of the day", "If you can't see the author of a message, try joining the club."],
];

async function main() {
  const connectionString = process.argv[2] || process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("Set DATABASE_URL or pass a connection string as an argument.");
  }

  const client = new Client({ connectionString });
  await client.connect();

  console.log("Creating tables...");
  await client.query(CREATE_TABLES);

  const { rows } = await client.query("SELECT COUNT(*)::int AS count FROM messages");

  if (rows[0].count > 0) {
    console.log("The database already has messages, so no sample data was added.");
  } else {
    console.log("Adding sample messages...");

    for (const [firstName, lastName, title, text] of sampleMessages) {
      const username = `${firstName.toLowerCase()}@example.com`;
      const passwordHash = await bcrypt.hash(crypto.randomBytes(24).toString("hex"), 10);

      const user = await client.query(
        `INSERT INTO users (first_name, last_name, username, password_hash, is_member)
         VALUES ($1, $2, $3, $4, TRUE)
         ON CONFLICT DO NOTHING
         RETURNING id`,
        [firstName, lastName, username, passwordHash]
      );

      if (user.rows[0]) {
        await client.query("INSERT INTO messages (title, text, user_id) VALUES ($1, $2, $3)", [
          title,
          text,
          user.rows[0].id,
        ]);
      }
    }
  }

  await client.end();
  console.log("Done!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
