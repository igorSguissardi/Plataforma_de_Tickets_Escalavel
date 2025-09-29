# Build stage
FROM node:20-alpine AS builder
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install


# Copy sources and build
COPY . .
RUN npm run build

# Production stage
FROM node:20-slim
WORKDIR /app
ENV NODE_ENV=production

# Install only production dependencies
COPY package*.json ./
RUN npm install --omit=dev

# Copy built artifacts and env (if present)
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/.env ./

EXPOSE 3005

CMD ["node", "dist/main"]
