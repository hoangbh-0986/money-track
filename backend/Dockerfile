FROM node:20-alpine

# Install PostgreSQL client for wait script
RUN apk add --no-cache postgresql-client

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Make wait script executable
RUN chmod +x wait-for-db.sh

# Expose port
EXPOSE 3000

# Default command (can be overridden by docker-compose)
CMD ["sh", "-c", "./wait-for-db.sh && npm run dev"]
