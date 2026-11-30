# ---------- Backend LendoMais (Node.js + Express) ----------
FROM node:20-alpine

WORKDIR /app
ENV NODE_ENV=production

# Instala só as dependências de produção (aproveita o cache de camadas)
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copia o código-fonte
COPY src ./src

# Roda como usuário sem privilégios (já existe na imagem node)
USER node

# O Render injeta a variável PORT; 3001 é o padrão local
ENV PORT=3001
EXPOSE 3001

CMD ["node", "src/server.js"]
