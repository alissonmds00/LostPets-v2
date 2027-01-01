# Contexto: a raiz do repositório. A mesma imagem serve à API, ao worker (`node dist/worker.js`) e às migrations (`node dist/banco/migrar.js`).
FROM node:24-alpine AS build
WORKDIR /repo
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/contracts/package.json packages/contracts/
COPY apps/api/package.json apps/api/
RUN pnpm install --frozen-lockfile --filter @lost-pets/api...
COPY packages/contracts packages/contracts
COPY apps/api apps/api
# Compila também o pacote de contratos, consumido a partir de `dist`.
RUN pnpm --filter @lost-pets/api run build
RUN pnpm --filter @lost-pets/api --prod deploy /saida

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /saida ./
USER node
CMD ["node", "dist/main.js"]
