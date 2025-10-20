const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const dbPath = process.env.DATABASE_PATH || './data/gitchat.db';
const dbDir = path.dirname(dbPath);

// Ensure data directory exists
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

// Initialize schema
const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
db.exec(schema);

// ===== Conversations =====
const createConversation = db.prepare(
  'INSERT INTO conversations (id, title, created_at, updated_at) VALUES (?, ?, ?, ?)'
);

const getConversation = db.prepare('SELECT * FROM conversations WHERE id = ?');

const listConversations = db.prepare(
  'SELECT * FROM conversations ORDER BY updated_at DESC'
);

const deleteConversation = db.prepare('DELETE FROM conversations WHERE id = ?');

const updateConversationTimestamp = db.prepare(
  'UPDATE conversations SET updated_at = ? WHERE id = ?'
);

// ===== Nodes =====
const saveNode = db.prepare(`
  INSERT INTO nodes (id, conversation_id, type, content, position_x, position_y, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    content = excluded.content,
    position_x = excluded.position_x,
    position_y = excluded.position_y
`);

const getNodes = db.prepare('SELECT * FROM nodes WHERE conversation_id = ?');

const deleteNode = db.prepare('DELETE FROM nodes WHERE id = ?');

// ===== Edges =====
const saveEdge = db.prepare(`
  INSERT INTO edges (id, conversation_id, source_id, target_id)
  VALUES (?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    source_id = excluded.source_id,
    target_id = excluded.target_id
`);

const getEdges = db.prepare('SELECT * FROM edges WHERE conversation_id = ?');

const deleteEdge = db.prepare('DELETE FROM edges WHERE id = ?');

module.exports = {
  db,
  createConversation,
  getConversation,
  listConversations,
  deleteConversation,
  updateConversationTimestamp,
  saveNode,
  getNodes,
  deleteNode,
  saveEdge,
  getEdges,
  deleteEdge,
};
