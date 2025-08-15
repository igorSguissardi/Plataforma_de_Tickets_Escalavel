# Como executar o Microsserviço de Eventos

Este guia descreve como executar o microsserviço de eventos em conjunto com o banco de dados usando Docker.

## Pré-requisitos

- Docker e Docker Compose instalados.

## Passos

1.  **Crie a rede Docker:**

    É necessário criar uma rede `bridge` para que os contêineres possam se comunicar. O nome da rede, conforme definido nos arquivos `docker-compose.yml`, é `connection`.

    ```bash
    docker network create project-network
    ```

2.  **Execute o contêiner do banco de dados:**

    Navegue até o diretório `src/db` e execute o Docker Compose para iniciar o banco de dados.

    ```bash
    cd ../../db
    docker-compose up -d
    ```

3.  **Execute o contêiner do microsserviço de eventos:**

    Depois, navegue até o diretório `src/microservices/events` e execute o Docker Compose para iniciar a aplicação. O comando `--build` garante que a imagem será construída caso ainda não exista ou precise ser atualizada.

    ```bash
    cd ../microservices/events
    docker-compose up -d --build
    ```

Após seguir esses passos, o microsserviço de eventos estará rodando na porta 8000 e se comunicando com o banco de dados na mesma rede Docker.
