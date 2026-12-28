# ── Stage 1: Build ─────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

ARG VITE_API_URL=http://localhost:5001
ENV VITE_API_URL=$VITE_API_URL

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json* ./
RUN npm ci

# Copy source and build
COPY . .
RUN npm run build

# ── Stage 2: Production ──────────────────────────────────────────────────────
# Since it's a static Vite app, we can serve it with a lightweight Node server 
# or Nginx. Let's install a simple static server.
FROM node:20-alpine AS production

WORKDIR /app
RUN npm install -g serve

COPY --from=builder /app/dist ./dist

EXPOSE 3000

CMD ["serve", "-s", "dist", "-l", "3000"]
