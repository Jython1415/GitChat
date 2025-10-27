# Archive Note

This project is being archived as of October 2025.

## What This Project Was

GitChat was an exploration of non-linear chat interfaces for LLM interactions, treating conversations as a flowchart structure where messages are nodes that can branch and be rewired.

## Why I'm Archiving It

While this was a valuable learning experience about the branching conversation space, I've realized that building a truly competitive chat interface from scratch requires reimplementing significant infrastructure:

- MCP (Model Context Protocol) client
- Prompt caching
- Many other features that existing chat interfaces provide

For a small hobby project meant for personal use, this level of implementation effort isn't justified. The core insight is that it's better to build extensions on top of existing chat clients that allow for extensibility and composability (like Claude Code and Git) rather than building everything from scratch.

## What I Learned

This project provided valuable insights into:
- The challenges of building branched conversation interfaces
- The complexity of modern LLM chat clients
- The importance of building on existing, extensible platforms
- What makes conversation branching challenging in practice

## Next Steps

Pivoting to build on top of Claude Code and Git, leveraging their existing extensibility rather than recreating foundational features.
