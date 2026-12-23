# Contexto: a raiz do repositório. API_URL e DEMONSTRACAO são lidas quando o contêiner sobe, não no build.
FROM node:24-alpine AS build
WORKDIR /repo
ENV NEXT_TELEMETRY_DISABLED=1 NEXT_SAIDA_REDUZIDA=1
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/contracts/package.json packages/contracts/
COPY apps/web/package.json apps/web/
RUN pnpm install --frozen-lockfile --filter @lost-pets/web...
COPY packages/contracts packages/contracts
COPY apps/web apps/web
# Compila também o pacote de contratos, consumido a partir de `dist`.
RUN pnpm --filter @lost-pets/web run build

FROM node:24-alpine
WORKDIR /app
# Sem HOSTNAME, o servidor escutaria só no nome que o Docker dá ao contêiner.
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /repo/apps/web/.next/standalone ./
COPY --from=build --chown=node:node /repo/apps/web/.next/static ./apps/web/.next/static
USER node
CMD ["node", "apps/web/server.js"]
