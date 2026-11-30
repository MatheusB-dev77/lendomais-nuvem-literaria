#!/bin/sh
# Executado automaticamente pela imagem oficial do nginx antes de subir o servidor.
# Gera /env-config.js com as variáveis de ambiente do container, permitindo
# trocar a URL da API sem rebuild da imagem.
set -e
cat > /usr/share/nginx/html/env-config.js <<EOT
window.__ENV__ = {
  VITE_API_URL: "${VITE_API_URL:-}"
};
EOT
echo "env-config.js gerado (VITE_API_URL=${VITE_API_URL:-<vazio>})"
