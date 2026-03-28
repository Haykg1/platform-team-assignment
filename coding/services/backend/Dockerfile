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
RUN npx nx build backend --skip-nx-cache

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=deps /app/package.json ./
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/services/backend/dist ./services/backend/dist
COPY --from=deps /app/services/backend/package.json ./services/backend/

EXPOSE 4000
CMD ["node", "services/backend/dist/index.js"]
