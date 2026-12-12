const pool = require("./pool");

// ===== Users =====

async function getUserById(id) {
  const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
  return rows[0] ?? null;
}

async function getUserByUsername(username) {
  const { rows } = await pool.query("SELECT * FROM users WHERE LOWER(username) = LOWER($1)", [
    username,
  ]);
  return rows[0] ?? null;
}

async function createUser({ firstName, lastName, username, passwordHash }) {
  const { rows } = await pool.query(
    `INSERT INTO users (first_name, last_name, username, password_hash)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [firstName, lastName, username, passwordHash]
  );
  return rows[0];
}

async function makeMember(userId) {
  await pool.query("UPDATE users SET is_member = TRUE WHERE id = $1", [userId]);
}

// Admins are always members too
async function makeAdmin(userId) {
  await pool.query("UPDATE users SET is_member = TRUE, is_admin = TRUE WHERE id = $1", [userId]);
}

// ===== Messages =====

async function getMessages() {
  const { rows } = await pool.query(`
    SELECT messages.*, users.first_name, users.last_name
    FROM messages
    JOIN users ON users.id = messages.user_id
    ORDER BY messages.created_at DESC, messages.id DESC
  `);
  return rows;
}

async function createMessage({ title, text, userId }) {
  await pool.query("INSERT INTO messages (title, text, user_id) VALUES ($1, $2, $3)", [
    title,
    text,
    userId,
  ]);
}

async function deleteMessage(id) {
  await pool.query("DELETE FROM messages WHERE id = $1", [id]);
}

module.exports = {
  getUserById,
  getUserByUsername,
  createUser,
  makeMember,
  makeAdmin,
  getMessages,
  createMessage,
  deleteMessage,
};
