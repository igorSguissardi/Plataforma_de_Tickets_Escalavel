#!/usr/bin/env bash
set -euo pipefail

# --- CONFIGURAÇÃO ---
DOCKERHUB_USER="${DOCKERHUB_USER:-meuuser}"   # ou export DOCKERHUB_USER=...
TAG="${TAG:-$(git rev-parse --short HEAD 2>/dev/null || date +%Y%m%d%H%M)}"
BACKEND_DIR="${BACKEND_DIR:-backend}"         
DRY_RUN="${DRY_RUN:-0}"                       # use 1 para testar (printa o que aconteceria sem rodar builds/push)
# ---------------------------------------

echo "Usuário Docker Hub: $DOCKERHUB_USER"
echo "Tag principal: $TAG"
echo "Procurando Dockerfiles em: $BACKEND_DIR"

# encontra arquivos que pareçam Dockerfiles (case-insensitive) até profundidade razoável
mapfile -t files < <(find "$BACKEND_DIR" -maxdepth 4 -type f \( -iname 'dockerfile' -o -iname '*dockerfile*' -o -iname 'Dockerfile' \) | sort -u)

if [ ${#files[@]} -eq 0 ]; then
  echo "Nenhum Dockerfile encontrado em $BACKEND_DIR. Saindo."
  exit 1
fi

for f in "${files[@]}"; do
  context_dir="$(dirname "$f")"

  # lógica para nome de imagem:
  # se o contexto terminar em "/service" (ex.: backend/auth/service), pegamos o pai (auth)
  # caso contrário, usamos o basename do context
  base="$(basename "$context_dir")"
  if [ "$base" = "service" ] || [ "$base" = "src" ]; then
    # pega o pai (por exemplo backend/auth/service -> auth)
    name="$(basename "$(dirname "$context_dir")")"
  else
    name="$base"
  fi

  # sanitizar nome (lowercase)
  name="$(echo "$name" | tr '[:upper:]' '[:lower:]')"

  # define full image names
  image="$DOCKERHUB_USER/$name"
  tag_sha="$image:$TAG"
  tag_latest="$image:latest"

  echo
  echo "==== Serviço detectado ===="
  echo "Dockerfile: $f"
  echo "Context: $context_dir"
  echo "Imagem: $image"
  echo "Tags: $tag_sha , $tag_latest"

  if [ "$DRY_RUN" = "1" ]; then
    continue
  fi

  # build (especifica o dockerfile custom se o nome não for 'Dockerfile')
  dockerfile_basename="$(basename "$f")"
  if [ "$dockerfile_basename" != "Dockerfile" ]; then
    echo "Building (dockerfile custom: $dockerfile_basename)..."
    sudo docker build -f "$f" -t "$tag_sha" "$context_dir"
  else
    echo "Building..."
    sudo docker build -t "$tag_sha" "$context_dir"
  fi

  # tag latest
  sudo docker tag "$tag_sha" "$tag_latest"

  # push (sha e latest)
  echo "Pushing $tag_sha ..."
  sudo docker push "$tag_sha"

  echo "Pushing $tag_latest ..."
  sudo docker push "$tag_latest"

done

echo
echo "=== Concluído: imagens buildadas e enviadas para $DOCKERHUB_USER (tag: $TAG) ==="
