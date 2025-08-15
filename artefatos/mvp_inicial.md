# Documentação dos Microsserviços (geralzão)

## Visão geral

Existem dois serviços principais, cada um focado em um domínio do produto. O serviço de Eventos gerencia o ciclo de vida de eventos, relacionando dados de evento, local e organizador e oferecendo fluxos de cadastro, consulta e listagem. O serviço de Autenticação cuida do ciclo de vida de usuários e do controle de acesso, com registro, autenticação baseada em token, recuperação de senha e endereços vinculados. Em ambos os casos, priorizam-se respostas consistentes, validação essencial e mensagens claras; a lógica de negócio permanece na camada de aplicação, enquanto a persistência é isolada por domínio e a comunicação ocorre por contratos simples em JSON.

---

## Serviço de Eventos

Este serviço cuida do cadastro, consulta e listagem de eventos, sempre relacionando as informações de local e organizador para que o cliente não precise fazer múltiplas consultas. A lógica de negócio impede duplicidade (por exemplo, checando nome e data do evento) e valida os dados essenciais. Em termos de estrutura, ele segue uma separação simples: a camada de API trata a entrada e a saída; a camada de aplicação orquestra as regras, monta respostas agregadas e chama a persistência; a camada de persistência encapsula o acesso ao banco; e os modelos/contratos descrevem tanto as entidades de domínio quanto os formatos de troca com o mundo externo. O serviço possui persistência própria e configurações via variáveis de ambiente, o que permite operar de forma independente e escalar horizontalmente quando necessário.

Esse serviço gerencia eventos e suas informações principais. Permite cadastrar, consultar e listar eventos com dados completos de local e organizador, pensando na experiência de quem consome essas informações no front.

### Integrações e operação

O serviço mantém seu próprio armazenamento de dados e usa variáveis de ambiente para configuração. É independente, stateless e preparado para escalar horizontalmente.

- Camadas e fluxo (resumo):
  - Camada de API/Controller: recebe as requisições HTTP, faz o mapeamento de entrada/saída e define os códigos de status.
  - Camada de Aplicação/Use Case: orquestra as regras de negócio, aplica validações de cenário e monta as respostas agregando os dados necessários.
  - Camada de Persistência/Repository: abstrai o acesso ao banco de dados e concentra operações de criação, consulta e atualização.
  - Modelos de Domínio e Contratos (Models/DTOs): Models representam as entidades do domínio; DTOs definem os formatos de dados expostos/recebidos pela API.


---

## Serviço de Autenticação (Auth)

Este serviço é responsável por criar e manter contas de usuário, autenticar acessos e apoiar a recuperação de senha. O fluxo típico envolve o registro do usuário, a autenticação com emissão de token e, quando necessário, a solicitação e confirmação da redefinição de senha. Endereços podem ser associados a cada usuário, permitindo armazenar múltiplos locais de entrega/contato. A estrutura segue a mesma lógica: uma camada de API que conversa com o exterior; serviços de aplicação que concentram as regras (como políticas de senha, verificação de conta ativa e montagem de respostas); uma camada de segurança que emite e valida tokens e aplica regras de acesso; uma camada de persistência para isolar o acesso a dados; e modelos/contratos claros para padronizar entradas e saídas. O serviço integra com e-mail para o fluxo de recuperação e utiliza variáveis de ambiente para configuração, mantendo-se pronto para escalar sem estado.

Esse serviço centraliza o ciclo de vida de usuários e o controle de acesso do sistema: cadastro, autenticação, recuperação de senha e gerenciamento de endereços associados.

### Estratégias e arquitetura — Serviço de Autenticação

- Camadas e fluxo (resumo):
  - Camada de API/Router: define endpoints, trata entrada/saída e códigos de status.
  - Camada de Aplicação/Serviços: concentra as regras de negócio (registro, autenticação, redefinição de senha, endereços) e orquestra integrações.

Este documento apresenta, de forma simples e direta, os dois serviços principais do backend: Eventos e Autenticação (Auth). A ideia é explicar o que cada um resolve, quais são os dados e fluxos principais, e dar um panorama da arquitetura e estratégias usadas, sem entrar em detalhes muito técnicos ou listagem de endpoints.

---

## Relatório de Testes

### Evidências por serviço

#### Auth

##### Lista de Usuários
![Lista de Usuários](./assets/mvp-inicial/list_all_users.jpeg)
Pequena descrição: GET /usuarios — retorna 200 com a lista de usuários cadastrados.

##### Login
![Login](./assets/mvp-inicial/login.jpeg)
Pequena descrição: POST /token — envia username e password (form-data); espera 200 com access_token e token_type.

##### Registrar
![Registrar](./assets/mvp-inicial/register_user.jpeg)
Pequena descrição: POST /registrar — cria usuário; resposta 201 com message e user_id.

#### Eventos

##### Criar evento
![Criar evento](./assets/mvp-inicial/create_event.jpeg)
Pequena descrição: POST — cria um evento com dados básicos (nome, data, local, organizador); espera 201 com identificador do evento.

##### Listar eventos
![Listar eventos](./assets/mvp-inicial/list_all_events.jpeg)
Pequena descrição: GET — retorna 200 com a lista de eventos; cada item inclui local e organizador agregados.

##### Buscar evento por ID
![Buscar evento por ID](./assets/mvp-inicial/event_by_id.jpeg)
Pequena descrição: GET /{id} — retorna 200 com o evento correspondente ou 404 se não encontrado.

## Vídeos de Evidência

Video de demonstração do frontend integrado com o backend.

[Clique aqui para acessar a pasta de vídeos](https://drive.google.com/drive/folders/173Z243MZUNdjXhwYdk4MggztqFz7fp-k?usp=sharing)

