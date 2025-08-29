# Backend

## Sprint 2

O desenvolvimento do backend durante a Sprint 2 consistiu na criação de um novo microsserviço, o `tickets`, e na conexão com o banco de dados **DynamoDB**, para os microsserviços `events` e `auth`.

O novo microsserviço é o responsável pelos ingressos dos eventos. Nele é feito o controle de quem possui os ingressos e se eles estão disponíveis ou não. O código foi desenvolvido na linguagem **Go** e está conectado a um banco de dados **PostgreSQL**, um banco relacional que, em casos de alta demanda, consegue gerenciar de forma eficiente a disponibilidade de cada ingresso. Esse banco foi criado dentro da instância **EC2**, ao invés de um **RDS**, com o objetivo de reduzir os custos. Essa abordagem garante que não haja **overbooking** e funciona de forma eficaz no backend.

Os microsserviços já existentes sofreram uma única mudança na arquitetura: o banco de dados responsável por armazenar suas informações. Tanto o microsserviço de **auth** quanto o de **events** agora possuem uma conexão com o **DynamoDB**, o banco não relacional da AWS.  

Os benefícios dessa abordagem dizem respeito a:  
- **Escalabilidade automática**: o DynamoDB lida melhor com variações de tráfego sem necessidade de gerenciamento manual de recursos.  
- **Baixa latência**: garante respostas rápidas mesmo em grande volume de requisições.  
- **Alta disponibilidade**: por ser um serviço gerenciado pela AWS, já vem configurado com redundância e tolerância a falhas.  

Após o desenvolvimento do novo microsserviço e das alterações nos antigos, os endpoints do backend foram [testados](#relatório-de-testes-microsserviços-auth-events-e-tickets) e, por fim, **deployados** utilizando o **Terraform**.  

### O que é Terraform?  
Terraform é uma ferramenta de **Infrastructure as Code (IaC)** que permite criar, configurar e versionar recursos de infraestrutura de forma automatizada. Com ele, toda a arquitetura na AWS pode ser descrita em arquivos de configuração, garantindo **reprodutibilidade**, **consistência** e **agilidade** nos processos de deploy.

### Por que a arquitetura é eficaz?  
A arquitetura adotada é eficaz pois combina:  
- **Uso de banco relacional (PostgreSQL)** para controle rigoroso da integridade e consistência dos ingressos.  
- **Uso de banco não relacional (DynamoDB)** para microsserviços que demandam maior escalabilidade e performance em consultas rápidas.  
- **Automação com Terraform**, que permite manter a infraestrutura de forma organizada, versionada e facilmente replicável em diferentes ambientes.  
Essa combinação garante **custo reduzido, escalabilidade e segurança**, além de diminuir riscos de falhas operacionais.

Para melhor entendimento do plano de deploy e da arquitetura atual do projeto, durante a sprint foi desenvolvida também a **arquitetura inicial**, que pode ser encontrada na documentação do projeto ou [clicando aqui](arquitetura-inicial.md).

Para um entendimento audiovisual de como as funções estão funcionando de forma prática, acesse o vídeo:  
[Vídeo de demonstração](https://drive.google.com/file/d/1CUOTdCr3Ub8WwmeCgtK8ciE60keICihI/view?usp=sharing).

---

## Conclusão
A Sprint 2 consolidou a base da arquitetura backend do projeto, trazendo um novo microsserviço dedicado ao controle de ingressos, além de aprimorar os microsserviços já existentes com a migração para o DynamoDB. O uso estratégico de diferentes bancos de dados, aliado à automação de deploy com Terraform, garante uma infraestrutura eficiente, escalável e preparada para suportar o crescimento do sistema. Dessa forma, o backend se torna mais robusto, confiável e otimizado para as próximas etapas de desenvolvimento.


# Relatório de Testes. Microsserviços: auth, events e tickets

## Resumo

### Ambiente de execução: 
Os runs foram executados contra o ambiente de staging do sistema (`ec2-54-242-236-31.compute-1.amazonaws.com`).

### Requisito não funcional aplicado: 
Todas as requisições devem responder em **≤ 300 ms** (critério adotado na validação de performance), conforme indicado pelo [RN03](requisitos.md).

### Conteúdo do relatório:
Descrição dos testes realizados, objetivos, resultados por endpoint, exemplos de requisição/resposta (anonimizados) extraídos dos runs, interpretação técnica das falhas, recomendações priorizadas com estimativa de esforço (Quick fix / Medium / Architectural change) e checklist para correção.

## 1. Ambiente e metadados

* Host alvo: `ec2-54-242-236-31.compute-1.amazonaws.com`
* Critério de aceitação de performance adotado nos testes: **Tempo de resposta ≤ 300 ms** (quando definido no teste).


## 2. Resultados por serviço (detalhado)

### Auth

Para este serviço, tivemos 2 endpoints testados — 1 com falha de tempo de resposta:

| Endpoint             | Método | Código esperado | Código obtido | Tempo (ms) | Resultado de performance | Observações                                                                            |
| -------------------- | ------ | --------------- | ------------- | ---------- | ------------------------ | -------------------------------------------------------------------------------------- |
| `/auth/registrar`    | POST   | 201 Created     | 201 Created   | **410**    | excedeu os 300 ms         | Testes funcionais (mensagem de criação e `user_id` UUID) passaram. Só falhou no tempo. |
| `/auth/usuarios/:id` | GET    | 200 OK          | 200 OK        | 125        | dentro do limite       |                                                                                        |

**Resultado final**: 5 assert pass / 1 assert fail.

A falha foi estritamente de latência no endpoint de registro, visto que a operação de criação em si retornou corretamente (201) e as validações funcionais passaram. Provável causa desse atraso foi o processamento síncrono pesado (como hash de senha com custo alto, operações de escrita no banco lentas, chamadas externas síncronas, ausência de connection pool etc.) ou latência de rede pontual.

Visando mitigar os impactos da falha anterior, propõe se as seguintes ações(prioridade média-alta):

1. Medir e perfilar o endpoint `/auth/registrar` em staging com logs de duração por etapa (hashing, validação, inserção DB, chamadas externas).
2. Verificar custo do algoritmo de hashing (bcrypt/argon2) — reduzir temporariamente o custo para testes e comparar.
3. Revisar uso de connection pooling do cliente de DB e latência entre app e banco.
4. Se houver chamadas a serviços externos (e.g., envio de e‑mail síncrono), torná-las assíncronas (fila/worker).
5. Reexecutar testes de carga simples (ab) e medir percentis (p50/p95/p99).

### Events

Para este serviço, tivemos 4 endpoints testados e todos passaram:

| Endpoint                      | Método | Código esperado | Código obtido | Tempo (ms) | Observações                                    |
| ----------------------------- | ------ | --------------- | ------------- | ---------- | ---------------------------------------------- |
| `/events/event`               | POST   | 201/200         | 201           | 150        | Resposta contém id e campos obrigatórios.      |
| `/events/events/:id`          | GET    | 200             | 200           | 123        | Resposta contém dados do evento.               |
| `/events/events`              | GET    | 200             | 200           | 284        | Retorna array de eventos.                      |
| `/events/events/:id` (DELETE) | DELETE | 200/204         | 200           | 223        | DELETE efetivo (GET subsequente retornou 404). |

**Resultado final**: 13 assert pass / 0 fail.

Com os testes, foi possível averiguar que o serviço é estável para os endpoints testados dentro dos critérios deste run. Em segundo momento, propõe-se a inclusão de testes de carga e cenários com dados maiores (ex.: listagem com 10k eventos) para garantir escalabilidade.

### Tickets

Para este serviço, tivemos 5 endpoints testados, 1 com falha de tempo de resposta:

| Endpoint                          | Método | Código esperado | Código obtido | Tempo (ms) | Resultado de performance | Observações                                                          |
| --------------------------------- | ------ | --------------- | ------------- | ---------- | ------------------------ | -------------------------------------------------------------------- |
| `/tickets/createTickets`          | POST   | 201 Created     | 201 Created   | 245        | dentro do limite                          | Resposta é array com mesmo número de itens.                          |
| `/tickets/buyTicket`              | POST   | 200 OK          | 200 OK        | 140        | dentro do limite                          | Mensagem de sucesso presente.                                        |
| `/tickets/tickets/event/:eventID` | GET    | 200 OK          | 200 OK        | **668**    | excedeu 300 ms         | Retorna array de tickets; todos com `ticket_type.event_id` corretos. |
| `/tickets/tickets/user/:userID`   | GET    | 200 OK          | 200 OK        | 141        | dentro do limite                          | Retorna array com itens contendo `ticket_id` e `ticket_type`.        |
| `/tickets/tickets/:id`            | GET    | 202 Accepted    | 202 Accepted  | 194        | dentro do limite                          | Resposta contém `ticket_id` igual ao id da URL.                      |

**Resultado final**: 16 assert pass / 1 assert fail.

Foi observado que o endpoint de listagem de tickets por evento apresenta latência alta (668 ms). A possíveis causas levantadas incluem: consultas que fazem JOINs pesados, N+1 queries, ausência de índices em `ticket_type.event_id`, retorno de payloads grandes sem paginação, ou processamento extra no servidor ao montar a resposta.

Visando mitigar os efeitos desse alto tempo de processamento, propõe-se as seguintes ações (prioridade alta):

1. Verificar a query executada para `/tickets/tickets/event/:eventID` e analisar planos de execução e índices (index on `ticket_type.event_id`).
2. Implementar paginação e/ou limites por padrão (`limit`, `offset` / cursor) para reduzir payloads grandes.
3. Conferir o mapeamento ORM para evitar N+1 (usar eager loading quando apropriado).
4. Considerar cache (Redis) para listagens frequentes e pouco mutáveis.
5. Habilitar compressão de resposta (gzip) se não estiver ativa.
6. Repetir testes após correções e medir percentis p50/p95/p99.


## 3. Matriz de Rastreabilidade de Requisitos Funcionais (RF)

A tabela abaixo mapeia cada requisito funcional (RF) aos endpoints e testes executados nas coleções Postman que você enviou. Para cada RF informo se houve cobertura pelos testes, o resultado observado e observações / recomendações.

| RF# | Caso de uso                 | Endpoints testados (coleções)                                                                        |              Cobertura pelo run | Resultado (funcional / perf.)                      | Observações / recomendações                                                                                                                                                                                                                                 |
| --- | --------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------: | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RF1 | Visualizar eventos          | `GET /events/events`, `GET /events/events/:id` (events)                                              |                       Coberto | Funcional: Pass / Perf: Pass (284 ms)              | Testes cobriram listagem e detalhe. Recomenda-se teste adicional para listas grandes (paginação).                                                                                                                                                           |
| RF2 | Comprar ingressos           | `POST /tickets/buyTicket` (tickets)                                                                  |                      Parcial | Funcional: Pass / Perf: Pass                       | Verificar se o teste incluiu autenticação obrigatória (login/token). Adicionar caso de teste que valide bloqueio para usuários não autenticados e variações de métodos de pagamento / falhas.                                                               |
| RF3 | Visualizar ingressos        | `GET /tickets/tickets/user/:userID`, `GET /tickets/tickets/:id` (tickets)                            |                       Coberto | Funcional: Pass / Perf: Pass                       | Cobertura adequada; incluir cenário com usuário sem ingressos e com muitos ingressos (paginação).                                                                                                                                                           |
| RF4 | Autenticar                  | **(login endpoint não presente nos runs)** — `POST /auth/registrar`, `GET /auth/usuarios/:id` (auth) | Parcial / Não coberto (login) | Funcional: Registrar Pass, Perf: **Fail** (410 ms) | Não houve execução explícita de `POST /auth/login` no run. Recomenda-se adicionar testes para: login com credenciais válidas, inválidas, token expirado/renovação, e teste de força/brute-force throttling. Corrigir latência do `registrar` (ES: ≤300 ms). |
| RF5 | Pesquisar eventos           | **Nenhum endpoint de busca testado**                                                                 |                   Não coberto | —                                                  | Adicionar endpoint de pesquisa (ex.: `GET /events/search?q=...`) e validar relevância, casos sem resultado e caracteres especiais.                                                                                                                          |
| RF6 | Filtrar por tipo de evento  | **Nenhum filtro testado explicitamente**                                                             |                   Não coberto | —                                                  | Testar query params como `GET /events/events?type=musical` e combinações de filtros (genre, date range). Verificar ordenação e total de resultados.                                                                                                         |
| RF7 | Escolher o tipo de ingresso | `POST /tickets/createTickets` (tickets) + `POST /tickets/buyTicket`                                  |                      Parcial | Funcional: Create/Buy Pass / Perf: Pass            | `createTickets` e `buyTicket` foram testados, mas recomenda-se testar especificamente seleção de `ticket_type` afetando preço e disponibilidade (ex.: PCD, meia). Incluir testes para comportamentos de estoque (quando quantidade esgota).                 |
| RF8 | Cadastrar                   | `POST /auth/registrar` (auth)                                                                        |                       Coberto | Funcional: Pass / Perf: **Fail** (410 ms)          | Fluxo de cadastro coberto funcionalmente. Correção de performance necessária (ex.: revisar hashing / operações síncronas). Adicionar testes de validação de campos obrigatórios e duplicidade de e-mail.                                                    |
| RF9 | Enviar ingresso por e-mail  | **Nenhum envio de e-mail verificado nos runs**                                                       |                   Não coberto | —                                                  | Adicionar testes que verifiquem disparo de e‑mail (mockar serviço SMTP/Email provider ou verificar enfileiramento). Testar conteúdo do e‑mail (anexos/QR code) e tratamento de falha no envio.                                                              |

### Observações gerais sobre a matriz

* Muitos RFs estão funcionalmente cobertos em nível básico pelos runs existentes (visualização de eventos, criação e compra de tickets, visualização de ingressos, cadastro), porém há lacunas em testes de segurança/autenticação (RF4), pesquisa/filtragem (RF5/RF6) e envio de e‑mail (RF9).
* Dois pontos de performance identificados impactam RF8 (`/auth/registrar`) e potencialmente RF2 (se o fluxo de compra depende de latência no auth): ambos excederam o requisito não funcional de **≤ 300 ms**.
* Recomenda-se priorizar (1) correção da latência no cadastro, (2) adicionar testes de login e autorização para validar RF4 e RF2, e (3) adicionar testes para pesquisa/filtragem e envio de e‑mail.

## 4. Anexos (sumário técnico das execuções)

Arquivos de run utilizados podem ser encontrados em [/assets/testes_backend/sprint 2](./assets/testes_backend/sprint%202/).
