
FROM node:26.13.1-alpine AS base

WORKDIR /app

# Install dependencies
FROM base AS deps

COPY package*.json ./
RUN npm ci

# Build application
FROM base AS builder

ENV NEXT_TELEMETRY_DISABLED=1

# Baked into the client bundle. Empty means "derive from window.location".
ARG NEXT_PUBLIC_API_BASE
ARG NEXT_PUBLIC_GATEWAY_WS_URL
ENV NEXT_PUBLIC_API_BASE=${NEXT_PUBLIC_API_BASE} \
    NEXT_PUBLIC_GATEWAY_WS_URL=${NEXT_PUBLIC_GATEWAY_WS_URL}

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npm run build

# Production runtime
FROM base AS runner

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

WORKDIR /app

RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
