#!/bin/bash
# 🎬 Demo dos Scripts Minimalistas

echo "🎬 Demo: Kubernetes Scripts Minimalistas"
echo "========================================"
echo

echo "📁 Scripts disponíveis:"
ls -la *.sh | awk '{print "   " $9 " (" $5 " bytes)"}'
echo

echo "🎯 Fluxo de uso típico:"
echo "   1. ./build.sh      # Constrói AMI (10-15 min)"
echo "   2. ./deploy.sh     # Deploya infra (3-5 min)"
echo "   3. ./test.sh       # Testa recursos"
echo "   4. ./status.sh     # Mostra status"
echo "   5. ./cleanup.sh    # Limpa tudo"
echo

echo "📊 Comparação de linhas:"
echo "   Antes: k8s-deploy.sh = 443 linhas"
echo "   Agora: 5 scripts = $(cat *.sh | wc -l) linhas total"
echo

echo "✨ Filosofia: Menos é mais!"