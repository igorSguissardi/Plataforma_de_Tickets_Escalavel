#!/bin/bash
# cloud-init style bootstrap for backend EC2 instances
# Instala git, docker e docker compose em Ubuntu 22.04
set -euxo pipefail

exec > /var/log/user-data.log 2>&1

echo "[BOOTSTRAP] Iniciando setup $(date)" 

# Atualiza pacotes básicos
apt-get update -y
DEBIAN_FRONTEND=noninteractive apt-get upgrade -y
apt-get install -y \
  git \
  ca-certificates \
  curl \
  gnupg \
  lsb-release \
  software-properties-common

# Instala Docker Engine (repo oficial)
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
chmod a+r /etc/apt/keyrings/docker.gpg

# Corrige: avalia arquitetura em tempo de execução
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo \"$VERSION_CODENAME\") stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null

apt-get update -y
apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# (Opcional) Instalar docker-compose standalone legacy (se desejar comando 'docker-compose')
if ! command -v docker-compose >/dev/null 2>&1; then
  curl -L "https://github.com/docker/compose/releases/download/2.27.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
  chmod +x /usr/local/bin/docker-compose || true
fi

# Habilita e inicia serviço Docker
systemctl enable docker
systemctl start docker

# Adiciona usuário ubuntu ao grupo docker (ignora erro se não existir)
if id ubuntu >/dev/null 2>&1; then
  usermod -aG docker ubuntu || true
fi

# (Opcional) Clonar repositório da aplicação se URL fornecida via variável de ambiente BACKEND_REPO_URL
if [ -n "${BACKEND_REPO_URL:-}" ]; then
  echo "[BOOTSTRAP] Clonando repo: $BACKEND_REPO_URL"
  su - ubuntu -c "git clone $BACKEND_REPO_URL app || true"
fi

# (Opcional) Rodar docker compose automaticamente se existir compose file
if [ -d "/home/ubuntu/app" ]; then
  cd /home/ubuntu/app || exit 0
  if [ -f docker-compose.yml ] || [ -f compose.yml ]; then
    echo "[BOOTSTRAP] Subindo stack docker compose"
    # Usa plugin moderno
    docker compose pull || true
    docker compose up -d || true
  fi
fi

echo "[BOOTSTRAP] Finalizado $(date)" 
# Marca conclusão
_touch_flag="/var/log/user-data.complete"
echo "ok" > $_touch_flag
