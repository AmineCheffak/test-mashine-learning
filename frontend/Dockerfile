# Build stage: Use Node.js Bookworm Slim to build the React app
FROM node:22-bookworm-slim AS build

# Set working directory
WORKDIR /app

# Copy package files and install dependencies (including optional for native bindings)
COPY package-lock.json package.json ./
RUN npm ci --include=optional

# Copy frontend source code
COPY . .

# Build the React application
RUN npm run build

# Production stage: Use Nginx Alpine to serve the built app
FROM nginx:alpine

# Copy built assets from build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]