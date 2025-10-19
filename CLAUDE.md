# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

GitChat is a non-linear chat interface for LLM interactions. It treats conversations as a flowchart structure where messages are nodes that can branch, merge, and be rewired. Unlike traditional linear chat interfaces, users can create parallel conversation branches, merge contexts, and regenerate responses while maintaining multiple conversation threads.

## Architecture

### Two-Component System

1. **Frontend (nodechat/)**: React application using React Flow for the flowchart interface
2. **Backend (server/)**: Express server that handles OpenAI API streaming requests

### Key Architectural Concepts

**Node-Based Conversation Model:**
- Each message is a node with a unique ID, type (userInput/llmResponse), and connections (parent/child edges)
- Nodes can have multiple parents (merged contexts) and multiple children (branched conversations)
- Conversation history is traversed recursively from any node to build context for LLM requests

**Context Building (Utility.js):**
- `getConversationHistory(node, nodes, edges)` recursively traverses parent nodes to build complete context
- The backend receives a tree-structured JSON representing the conversation history
- Each node includes: id, role (user/assistant), parent IDs, content, child IDs

**Response Regeneration:**
- When a user input is edited, all descendant LLM responses are regenerated in cascade
- Uses `findAllDescendants()` to identify affected nodes
- Each LLM response regenerates based on its complete ancestor chain

## Development Commands

### Frontend (nodechat/)
```bash
cd nodechat
npm install          # Install dependencies
npm start            # Start development server (http://localhost:3000)
npm run build        # Build for production
npm test             # Run tests
```

### Backend (server/)
```bash
cd server
npm install          # Install dependencies
npm start            # Start server (http://localhost:8000)
npm run dev          # Start with nodemon for auto-restart
```

**Required:** Create `.env` file in `server/` with:
```
OPENAI_API_KEY=your_api_key_here
```

## Key Components

### NodeChat.js (Main Component)
- Manages React Flow state (nodes, edges) via `useNodesState` and `useEdgesState`
- `addNode()`: Creates new nodes at viewport center or relative to source node with random offsets
- `handleSendMessage()`: Creates user input → LLM response node pair, builds context, streams response
- `onConnect()`: Creates custom edges with delete functionality
- Context menu: Right-click operations (replicate node, create connected node)

### UserInputNode.js
- Green nodes representing user messages
- Double-click to edit, auto-resizes based on content (10-35em width range)
- Regenerate button (♻️) triggers cascade regeneration of all descendant LLM responses
- Fold/expand functionality for long content (threshold: 160px)

### LLMResponseNode.js
- Blue nodes with markdown rendering (via react-markdown)
- Syntax highlighting for code blocks (react-syntax-highlighter)
- Starts folded (max 10em height), can expand to 30em
- Double-click to edit response content

### Utility.js
- `sendConversationRequest()`: Handles SSE streaming from backend
- `getConversationHistory()`: Builds tree-structured conversation context
- `findAllDescendants()` / `findAllPrecedents()`: Graph traversal utilities

### server.js (Backend)
- Single `/generate` endpoint for streaming LLM responses
- Loads system prompt from `llm-branched-conversation-prompt.md` on startup
- Receives conversation history as tree structure, formats for OpenAI API
- Streams response chunks via Server-Sent Events (SSE)
- Uses GPT-4o model

## Development Notes

- **Node Positioning:** Uses random offsets when creating nodes to prevent perfect overlaps (see `currentOverlapOffset` and randomization in `addNode()`)
- **Streaming Pattern:** Backend streams via SSE, frontend buffers and parses `data:` chunks
- **Graph State Synchronization:** Uses `reactFlow.getNodes()` and `reactFlow.getEdges()` to get current state before operations
- **System Prompt:** The LLM receives special instructions about handling branched/merged conversations (see `llm-branched-conversation-prompt.md`)

## Common Tasks

**Adding new node types:**
1. Create component in `src/components/`
2. Register in `nodeTypes` object in NodeChat.js
3. Handle in `addNode()` function

**Modifying LLM behavior:**
- Edit `server/llm-branched-conversation-prompt.md`
- Restart server to reload system prompt

**Changing conversation history format:**
- Update `getConversationHistory()` in Utility.js
- Update backend's expectation of the JSON structure
- Update system prompt if needed
