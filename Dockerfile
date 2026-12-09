# ---- deps ----
FROM node:26.15.0-slim AS deps
WORKDIR /app

RUN npm install -g pnpm@12.28.0

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY .npmrc .npmrc
RUN pnpm install --frozen-lockfile

# ---- builder ----
FROM node:26.15.0-slim AS builder
WORKDIR /app

RUN npm install -g pnpm@12.28.0

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1

ARG ADMIN_PASSWORD=dummy-build-value
ARG ORGANIZER_SESSION_SECRET=dummy-build-secret-32-chars-minimum
ENV ADMIN_PASSWORD=$ADMIN_PASSWORD
ENV ORGANIZER_SESSION_SECRET=$ORGANIZER_SESSION_SECRET

RUN pnpm build

# ---- runner ----
FROM node:26.15.0-slim AS runner
WORKDIR /app

RUN npm install -g pnpm@12.28.0

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV DATA_DIR=/data

RUN mkdir -p /data/polls

COPY --from=builder /app/ /app/

VOLUME ["/data"]
EXPOSE 3000

CMD ["pnpm", "start"]