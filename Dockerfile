FROM node:22-alpine AS builder
WORKDIR /app

RUN apk add --no-cache git python3 make g++

COPY package.json yarn.lock* ./
RUN yarn install --frozen-lockfile || yarn install

COPY . .
RUN yarn build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

RUN apk add --no-cache git python3 make g++ bash

COPY package.json yarn.lock* ./
RUN yarn install --production --frozen-lockfile || yarn install --production

COPY --from=builder /app/dist ./dist
COPY resources ./resources
COPY scripts ./scripts

EXPOSE 3002
CMD ["node", "dist/main.js"]
