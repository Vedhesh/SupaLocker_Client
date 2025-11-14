# Multi-stage Dockerfile for supa-vault-keeper (Vite + React)

# --- Build stage ---
FROM node:20-alpine AS build

# Create app directory
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy the rest of the source code
COPY . .

# Build the Vite app
RUN npm run build

# --- Runtime stage ---
FROM nginx:alpine AS runtime

# Copy built assets from build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Expose HTTP port
EXPOSE 80

# Use Nginx default command
CMD ["nginx", "-g", "daemon off;"]
