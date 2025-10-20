# Multi-stage build for GitChat

# Stage 1: Build frontend
FROM node:20 AS frontend-build
WORKDIR /app/frontend

# Copy frontend package files
COPY nodechat/package*.json ./
RUN npm ci

# Copy frontend source
COPY nodechat/ ./

# Build frontend
RUN npm run build

# Stage 2: Production image
FROM node:20-slim
WORKDIR /app

# Install backend dependencies
COPY server/package*.json ./
RUN npm ci --production

# Copy backend code
COPY server/ ./

# Copy built frontend from stage 1
COPY --from=frontend-build /app/frontend/build ./public

# Create data directory
RUN mkdir -p /app/data

# Expose port
EXPOSE 3000

# Set environment variables
ENV NODE_ENV=production
ENV DATABASE_PATH=/app/data/gitchat.db
ENV PORT=3000

# Start server
CMD ["node", "server.js"]
