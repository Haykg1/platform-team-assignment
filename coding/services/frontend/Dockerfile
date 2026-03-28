# syntax=docker/dockerfile:1
FROM node:20-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json* nx.json tsconfig.base.json ./
COPY packages ./packages
COPY services/backend ./services/backend
COPY services/event-service ./services/event-service
COPY services/frontend ./services/frontend

RUN npm ci

FROM deps AS build
ENV NEXT_TELEMETRY_DISABLED=1
RUN npx nx build frontend --skip-nx-cache

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

COPY --from=build /app/services/frontend/.next/standalone ./
COPY --from=build /app/services/frontend/.next/static ./services/frontend/.next/static

EXPOSE 3000
CMD ["node", "services/frontend/server.js"]
