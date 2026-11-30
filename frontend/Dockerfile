# ---------- Etapa 1: build do React com Vite ----------
FROM node:20-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Opcional: fixa a URL da API no build (docker build --build-arg VITE_API_URL=...)
# No Render a URL é injetada em tempo de execução, então isso pode ficar vazio.
ARG VITE_API_URL=""
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# ---------- Etapa 2: servir os arquivos estáticos com Nginx ----------
FROM nginx:1.27-alpine

# Template processado com envsubst pela imagem oficial (substitui ${PORT})
COPY docker/nginx.conf.template /etc/nginx/templates/default.conf.template
# Script que gera /env-config.js com VITE_API_URL no start do container
COPY docker/40-env-config.sh /docker-entrypoint.d/40-env-config.sh
RUN chmod +x /docker-entrypoint.d/40-env-config.sh

COPY --from=build /app/dist /usr/share/nginx/html

# Só ${PORT} deve ser substituído no template (preserva $uri do nginx)
ENV NGINX_ENVSUBST_FILTER=PORT
ENV PORT=80
EXPOSE 80
