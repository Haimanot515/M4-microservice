# Build from the monorepo root: docker build -f apps/orders-service/Dockerfile .
FROM node:20-alpine AS builder
WORKDIR /repo

COPY package*.json ./
COPY packages/shared-dto/package.json packages/shared-dto/
COPY apps/orders-service/package.json apps/orders-service/
RUN npm install

COPY packages/shared-dto packages/shared-dto
COPY apps/orders-service apps/orders-service
COPY tsconfig.base.json ./

RUN npm run build --workspace=shared-dto
RUN npm run build --workspace=orders-service

FROM node:20-alpine AS production
WORKDIR /repo
ENV NODE_ENV=production

COPY --from=builder /repo/package*.json ./
COPY --from=builder /repo/packages/shared-dto/package.json packages/shared-dto/
COPY --from=builder /repo/apps/orders-service/package.json apps/orders-service/
RUN npm install --omit=dev --workspace=orders-service --workspace=shared-dto

COPY --from=builder /repo/packages/shared-dto/dist packages/shared-dto/dist
COPY --from=builder /repo/apps/orders-service/dist apps/orders-service/dist

RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

EXPOSE 4002
CMD ["node", "apps/orders-service/dist/main.js"]
