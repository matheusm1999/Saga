FROM node:22-alpine
RUN corepack enable
WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY tsconfig.base.json ./
COPY apps/order-service/tsconfig.json apps/order-service/tsconfig.json
COPY apps/api-gateway/package.json apps/api-gateway/package.json
COPY apps/product-service/package.json apps/product-service/package.json
COPY apps/order-service/package.json apps/order-service/package.json
COPY apps/payment-service/package.json apps/payment-service/package.json
RUN pnpm install --frozen-lockfile

COPY apps/order-service/src apps/order-service/src
RUN pnpm --filter order-service build

CMD ["pnpm", "--filter", "order-service", "start"]
