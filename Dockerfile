# Stage 1: Build static React & TypeScript production assets via Vite
FROM node:20-alpine AS builder

WORKDIR /app

# Cache dependency layer before copying application source
COPY package*.json ./
RUN npm ci

# Copy full application source files
COPY . .

# Build the static React application
RUN npm run build


# Stage 2: Hardened Production Node Runtime
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# Install production dependencies only and global tsx runner
COPY package*.json ./
RUN npm ci --omit=dev && npm install -g tsx

# Copy compiled frontend assets from builder stage
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/public ./public

# Copy minimum required server entrypoint & configuration
COPY server.ts ./
COPY tsconfig.json ./
COPY vite.config.ts ./

# Run container as non-root user for security hardening
USER node

# Expose portal port
EXPOSE 3000

# Launch server
CMD ["tsx", "server.ts"]
