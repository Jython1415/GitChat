// API client for GitChat backend
const API_BASE = process.env.REACT_APP_API_URL || '';

export const api = {
  async listConversations() {
    const res = await fetch(`${API_BASE}/api/conversations`);
    if (!res.ok) throw new Error('Failed to list conversations');
    return res.json();
  },

  async createConversation(id, title) {
    const res = await fetch(`${API_BASE}/api/conversations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, title }),
    });
    if (!res.ok) throw new Error('Failed to create conversation');
    return res.json();
  },

  async getConversation(id) {
    const res = await fetch(`${API_BASE}/api/conversations/${id}`);
    if (!res.ok) throw new Error('Failed to get conversation');
    return res.json();
  },

  async deleteConversation(id) {
    const res = await fetch(`${API_BASE}/api/conversations/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete conversation');
    return res.json();
  },

  async saveNode(node) {
    const res = await fetch(`${API_BASE}/api/nodes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(node),
    });
    if (!res.ok) throw new Error('Failed to save node');
    return res.json();
  },

  async deleteNode(id) {
    const res = await fetch(`${API_BASE}/api/nodes/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete node');
    return res.json();
  },

  async saveEdge(edge) {
    const res = await fetch(`${API_BASE}/api/edges`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(edge),
    });
    if (!res.ok) throw new Error('Failed to save edge');
    return res.json();
  },

  async deleteEdge(id) {
    const res = await fetch(`${API_BASE}/api/edges/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete edge');
    return res.json();
  },
};
