# syntax=docker/dockerfile:1
# The portal keeps its data in PostgreSQL (DATABASE_URL), so the container itself stores nothing.
# Pinned by digest so a changed or tampered tag cannot alter the build; Dependabot proposes digest updates.

FROM node:26-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --ignore-scripts

FROM node:26-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:26-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS run
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=5174 \
    HOSTNAME=0.0.0.0
# Run as an unprivileged user.
RUN addgroup -S portal && adduser -S portal -G portal
# The standalone output mirrors the repository, so the server sits in nfe/.
COPY --from=build --chown=portal:portal /app/nfe/.next/standalone ./
COPY --from=build --chown=portal:portal /app/nfe/.next/static ./nfe/.next/static
COPY --from=build --chown=portal:portal /app/nfe/public ./nfe/public
USER portal
EXPOSE 5174
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "nfe/server.js"]
