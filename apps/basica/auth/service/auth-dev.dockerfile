FROM python:3.12-slim

WORKDIR /app

# Instala dependências do sistema para compilar psycopg2-binary
RUN apt-get update && apt-get install -y build-essential libpq-dev curl && rm -rf /var/lib/apt/lists/*

# Instalar python-dotenv primeiro
RUN pip install python-dotenv

# Copiar requirements primeiro para aproveitar cache do Docker
COPY requirements.txt /app/

# Instalar dependências Python
RUN pip install --no-cache-dir -r requirements.txt \
    --index-url https://pypi.tuna.tsinghua.edu.cn/simple \
    --trusted-host pypi.tuna.tsinghua.edu.cn

# Criar usuário não-root
RUN useradd -m devuser

# Copiar código da aplicação
COPY . /app/

# Copiar .env se existir, senão criar um básico
RUN if [ -f .env ]; then \
        echo ".env encontrado, usando arquivo existente"; \
    else \
        echo "Criando .env básico para desenvolvimento"; \
        echo "DEBUG=true" > .env; \
        echo "LOG_LEVEL=DEBUG" >> .env; \
        echo "SECRET_KEY=dev-secret-key-change-in-production" >> .env; \
        echo "ACCESS_TOKEN_EXPIRE_MINUTES=60" >> .env; \
        echo "DATABASE_URL=postgresql://admin:example_password@postgres:5432/myapp_db" >> .env; \
    fi

# Ajustar permissões
RUN chown -R devuser:devuser /app && \
    chmod 644 /app/.env

# Mudar para usuário não-root
USER devuser

# Definir variáveis de ambiente
ENV PYTHONPATH=/app
ENV PYTHONUNBUFFERED=1


# Comando para rodar a aplicação
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8084", "--reload", "--reload-dir", "/app"]