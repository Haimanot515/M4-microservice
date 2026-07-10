# Build from the monorepo root: docker build -f apps/products-service/Dockerfile .
FROM node:20-alpine AS builder
WORKDIR /repo

COPY package*.json ./
COPY packages/shared-dto/package.json packages/shared-dto/
COPY apps/products-service/package.json apps/products-service/
RUN npm install

COPY packages/shared-dto packages/shared-dto
COPY apps/products-service apps/products-service
COPY tsconfig.base.json ./

RUN npm run build --workspace=shared-dto
RUN npm run build --workspace=products-service

FROM node:20-alpine AS production
WORKDIR /repo
ENV NODE_ENV=production

COPY --from=builder /repo/package*.json ./
COPY --from=builder /repo/packages/shared-dto/package.json packages/shared-dto/
COPY --from=builder /repo/apps/products-service/package.json apps/products-service/
RUN npm install --omit=dev --workspace=products-service --workspace=shared-dto

COPY --from=builder /repo/packages/shared-dto/dist packages/shared-dto/dist
COPY --from=builder /repo/apps/products-service/dist apps/products-service/dist

RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

EXPOSE 4001
CMD ["node", "apps/products-service/dist/main.js"]
