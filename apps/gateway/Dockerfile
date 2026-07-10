# Build from the monorepo root: docker build -f apps/gateway/Dockerfile .
FROM node:20-alpine AS builder
WORKDIR /repo

COPY package*.json ./
COPY packages/shared-dto/package.json packages/shared-dto/
COPY apps/gateway/package.json apps/gateway/
RUN npm install

COPY packages/shared-dto packages/shared-dto
COPY apps/gateway apps/gateway
COPY tsconfig.base.json ./

RUN npm run build --workspace=shared-dto
RUN npm run build --workspace=gateway

FROM node:20-alpine AS production
WORKDIR /repo
ENV NODE_ENV=production

COPY --from=builder /repo/package*.json ./
COPY --from=builder /repo/packages/shared-dto/package.json packages/shared-dto/
COPY --from=builder /repo/apps/gateway/package.json apps/gateway/
RUN npm install --omit=dev --workspace=gateway --workspace=shared-dto

COPY --from=builder /repo/packages/shared-dto/dist packages/shared-dto/dist
COPY --from=builder /repo/apps/gateway/dist apps/gateway/dist

RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

EXPOSE 3000
CMD ["node", "apps/gateway/dist/main.js"]
