const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

const dbOps = require('./db');

const app = express();
const port = process.env.PORT || 8000;

// Configure CORS
app.use(cors({
  origin: 'http://localhost:3000', // Replace with your frontend URL
  credentials: true
}));
app.use(express.json());

// Configure OpenAI API
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

let systemPrompt;

async function loadSystemPrompt() {
  try {
    systemPrompt = await fs.readFile("llm-branched-conversation-prompt.md", "utf-8");
  } catch (error) {
    console.error("Error loading system prompt:", error);
    process.exit(1);
  }
}

// ===== API Endpoints =====

// Get all conversations
app.get('/api/conversations', (req, res) => {
  try {
    const conversations = dbOps.listConversations.all();
    res.json(conversations);
  } catch (error) {
    console.error('Error listing conversations:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create a new conversation
app.post('/api/conversations', (req, res) => {
  try {
    const { id, title } = req.body;
    const now = Date.now();
    dbOps.createConversation.run(id, title || 'New Conversation', now, now);
    res.json({ id, title: title || 'New Conversation', created_at: now, updated_at: now });
  } catch (error) {
    console.error('Error creating conversation:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get a conversation with its nodes and edges
app.get('/api/conversations/:id', (req, res) => {
  try {
    const { id } = req.params;
    const conversation = dbOps.getConversation.get(id);

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    const nodes = dbOps.getNodes.all(id);
    const edges = dbOps.getEdges.all(id);

    res.json({ conversation, nodes, edges });
  } catch (error) {
    console.error('Error getting conversation:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete a conversation
app.delete('/api/conversations/:id', (req, res) => {
  try {
    dbOps.deleteConversation.run(req.params.id);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting conversation:', error);
    res.status(500).json({ error: error.message });
  }
});

// Save a node
app.post('/api/nodes', (req, res) => {
  try {
    const { id, conversationId, type, content, position } = req.body;
    dbOps.saveNode.run(
      id,
      conversationId,
      type,
      content,
      position.x,
      position.y,
      Date.now()
    );
    dbOps.updateConversationTimestamp.run(Date.now(), conversationId);
    res.json({ success: true });
  } catch (error) {
    console.error('Error saving node:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete a node
app.delete('/api/nodes/:id', (req, res) => {
  try {
    dbOps.deleteNode.run(req.params.id);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting node:', error);
    res.status(500).json({ error: error.message });
  }
});

// Save an edge
app.post('/api/edges', (req, res) => {
  try {
    const { id, conversationId, source, target } = req.body;
    dbOps.saveEdge.run(id, conversationId, source, target);
    dbOps.updateConversationTimestamp.run(Date.now(), conversationId);
    res.json({ success: true });
  } catch (error) {
    console.error('Error saving edge:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete an edge
app.delete('/api/edges/:id', (req, res) => {
  try {
    dbOps.deleteEdge.run(req.params.id);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting edge:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/generate", async (req, res) => {
  try {
    const { conversation } = req.body;

    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    });

    // Conversation is now a simple array of {role, content} objects
    // Prepend system prompt to the conversation
    const messages = [
      { role: "system", content: systemPrompt },
      ...conversation
    ];

    const stream = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: messages,
      stream: true,
    });

    for await (const chunk of stream) {
      if (chunk.choices[0]?.delta?.content) {
        res.write(`data: ${JSON.stringify({ content: chunk.choices[0].delta.content })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ content: "[DONE]" })}\n\n`);
    res.end();
  } catch (error) {
    console.error("Error in generate endpoint:", error);
    res.status(500).json({ error: error.message });
  }
});

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'public')));

  // Serve React app for all other routes
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });
}

async function startServer() {
  await loadSystemPrompt();
  app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
  });
}

startServer();