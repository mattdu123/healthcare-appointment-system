# Development stage
FROM node:20-alpine AS development

WORKDIR /usr/src/app

RUN mkdir -p /usr/src/app/uploads
# Install pnpm
RUN npm install -g pnpm

# Copy source code
COPY . .

# Install dependencies
RUN pnpm install

# Generate Prisma Client
RUN pnpm run prisma:generate

# Run database migrations and seed in development
CMD ["sh", "-c", "pnpm run prisma:migrate && pnpm run prisma:generate && pnpm run prisma:seed && pnpm start:dev"]

# Build stage
FROM node:20-alpine AS build

WORKDIR /usr/src/app

RUN mkdir -p /usr/src/app/uploads

# Install pnpm
RUN npm install -g pnpm

# Copy source code
COPY . .

# Install dependencies
RUN pnpm install --frozen-lockfile

# Generate Prisma Client
RUN pnpm run prisma:generate

# Build application
RUN pnpm build

# Compile seed script to JavaScript
RUN pnpm exec tsc src/prisma/seed.ts --outDir dist/prisma

# Staging stage
FROM node:20-alpine AS staging

WORKDIR /usr/src/app

RUN mkdir -p /usr/src/app/uploads

# Install pnpm
RUN npm install -g pnpm

# Copy package files and husky directory
COPY package.json pnpm-lock.yaml ./
COPY .husky/ ./.husky/

# Set NODE_ENV for husky to skip in production
ENV NODE_ENV=production

# Install production dependencies only
RUN pnpm install --frozen-lockfile --prod

# Copy built application
COPY --from=build /usr/src/app/dist ./dist
COPY --from=build /usr/src/app/node_modules/prisma ./node_modules/prisma
COPY --from=build /usr/src/app/node_modules/@prisma ./node_modules/@prisma

# Copy Prisma schema, migrations and seeds
COPY src/prisma/schema.prisma ./src/prisma/
COPY src/prisma/migrations ./src/prisma/migrations
COPY --from=build /usr/src/app/dist/prisma/seed.js ./src/prisma/

# Generate Prisma Client
RUN pnpm run prisma:generate

# Expose port
EXPOSE 4000

# Run migrations, seed, and start the application
CMD sh -c "pnpm run prisma:migrate deploy && node src/prisma/seed.js && node dist/main"

# Production stage
FROM node:20-alpine AS production

WORKDIR /usr/src/app

RUN mkdir -p /usr/src/app/uploads

# Install pnpm
RUN npm install -g pnpm

# Copy package files and husky directory
COPY package.json pnpm-lock.yaml ./
COPY .husky/ ./.husky/

# Set NODE_ENV for husky to skip in production
ENV NODE_ENV=production

# Install production dependencies only
RUN pnpm install --frozen-lockfile --prod

# Copy built application
COPY --from=build /usr/src/app/dist ./dist
COPY --from=build /usr/src/app/node_modules/prisma ./node_modules/prisma
COPY --from=build /usr/src/app/node_modules/@prisma ./node_modules/@prisma

# Copy Prisma schema and migrations
COPY src/prisma/schema.prisma ./src/prisma/
COPY src/prisma/migrations ./src/prisma/migrations

# Generate Prisma Client for production
RUN pnpm run prisma:generate

# Expose port
EXPOSE 4000

# Run migrations and start the application
CMD sh -c "pnpm run prisma:migrate deploy && node dist/main"
