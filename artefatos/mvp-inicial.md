# Documentação dos Microsserviços (geralzão)

## Visão geral

Existem dois serviços principais, cada um focado em um domínio do produto. O serviço de Eventos gerencia o ciclo de vida de eventos, relacionando dados de evento, local e organizador e oferecendo fluxos de cadastro, consulta e listagem. O serviço de Autenticação cuida do ciclo de vida de usuários e do controle de acesso, com registro, autenticação baseada em token, recuperação de senha e endereços vinculados. Em ambos os casos, priorizam-se respostas consistentes, validação essencial e mensagens claras; a lógica de negócio permanece na camada de aplicação, enquanto a persistência é isolada por domínio e a comunicação ocorre por contratos simples em JSON.

---

## Serviço de Eventos

Este serviço cuida do cadastro, consulta e listagem de eventos, sempre relacionando as informações de local e organizador para que o cliente não precise fazer múltiplas consultas. A lógica de negócio impede duplicidade (por exemplo, checando nome e data do evento) e valida os dados essenciais. Em termos de estrutura, ele segue uma separação simples: a camada de API trata a entrada e a saída; a camada de aplicação orquestra as regras, monta respostas agregadas e chama a persistência; a camada de persistência encapsula o acesso ao banco; e os modelos/contratos descrevem tanto as entidades de domínio quanto os formatos de troca com o mundo externo. O serviço possui persistência própria e configurações via variáveis de ambiente, o que permite operar de forma independente e escalar horizontalmente quando necessário.

Esse serviço gerencia eventos e suas informações principais. Permite cadastrar, consultar e listar eventos com dados completos de local e organizador, pensando na experiência de quem consome essas informações no front.

### Principais dados e entidades

Os principais elementos do domínio são o Evento (nome, descrição, data, imagem e gênero), o Local (identificação e endereço onde o evento acontece) e o Organizador (informações de contato). As respostas do serviço tendem a trazer esses dados já combinados, facilitando o uso no front.

### Fluxos principais (conceituais)

O cadastro recebe os dados do evento e, quando necessário, também registra local e organizador; a resposta retorna o conjunto completo. A consulta reúne as informações do evento com seus relacionados e a listagem entrega coleções prontas para uso, reduzindo idas e vindas do cliente.

### Regras e políticas

Para manter a integridade, o serviço evita duplicidades com base na combinação de nome e data, valida campos essenciais e adota mensagens de erro objetivas. A consistência das respostas é tratada como prioridade para simplificar o consumo.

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

### Principais dados e entidades

Os elementos centrais são o Usuário (identificação, dados pessoais básicos e status), o Endereço (um ou mais registros associados ao usuário) e os artefatos de autenticação (credenciais e tokens). As respostas evitam expor dados sensíveis e seguem formatos consistentes.

### Fluxos principais (conceituais)

O registro cria uma conta com dados essenciais e opcionais; a autenticação valida as credenciais e emite um token com expiração; a recuperação de senha utiliza verificação por token para concluir a redefinição; e os endereços podem ser criados e consultados conforme a necessidade do usuário.

### Políticas e boas práticas

O serviço adota regras mínimas de senha, verifica contas ativas, protege rotas sensíveis e utiliza tokens com expiração. As mensagens de erro são claras e o tratamento é consistente para facilitar a experiência do usuário.

### Integrações e operação

Mantém persistência própria do domínio de usuários, integra com e-mail para recuperação de senha e usa variáveis de ambiente para controlar aspectos como segurança e CORS.

### Estratégias e arquitetura — Serviço de Autenticação

- Camadas e fluxo (resumo):
  - Camada de API/Router: define endpoints, trata entrada/saída e códigos de status.
  - Camada de Aplicação/Serviços: concentra as regras de negócio (registro, autenticação, redefinição de senha, endereços) e orquestra integrações.

---

## Frontend (MVP)

### Objetivo
Fornecer uma camada de interação simples para: (1) Registro e Login de usuários; (2) Listagem de eventos; (3) Criação de novos eventos autenticados (ou fluxo básico de criação). Tudo consumindo os microsserviços via um único domínio/origem por trás de um Nginx reverse proxy.

### Stack e Principais Dependências
- React + TypeScript
- React Router (navegação SPA)
- React Query (cache, invalidação e estados de requisição)
- Axios (dois clientes: apiAuth e apiEvents)
- Context API (AuthContext para sessão e usuário logado)
- Toasts (feedback de sucesso/erro)

### Arquitetura Lógica
- Camada de Serviços de API: `src/api/` expõe funções tipadas para auth e eventos.
- Camada de Estado de Sessão: `AuthContext` mantém usuário, executa login, register, logout (futuro) e `refreshUser` (consulta /auth/usuarios/me para retomar sessão via cookie/token).
- Camada de Páginas: Login, Register, CreateEvent, (Home/List Events). Orquestram formulários e chamadas.
- Componentes de Domínio: `EventForm` encapsula validação, submissão e aciona invalidação de cache de listagem.
- Tipagem: `types/` centraliza contratos consumidos (User, Auth payloads, Event DTOs futuros).

### Comunicação com o Backend
- Nginx encaminha:
  - `/auth/` -> serviço FastAPI (Auth)
  - `/events/` -> serviço Go (Events)
- `apiAuth`: `withCredentials: true` para permitir envio de cookies de sessão (mesmo site / proxy comum).
- `apiEvents`: `withCredentials: false` (opera stateless, apenas JSON);
- CORS: liberado nos dois serviços para a origem do frontend; cabeçalhos e credenciais adequados já configurados.

### Fluxo de Inicialização (Sessão)
1. App monta e dispara `refreshUser()` (chama `/auth/usuarios/me`).
2. Se sucesso: popula contexto de usuário (estado autenticado). Se falha: segue como visitante.
3. Componentes que dependem de usuário podem condicionar renderização (e futura proteção de rotas).

### Fluxo de Registro
1. Usuário preenche formulário (nome, email, senha...).
2. Chamada POST `/auth/usuarios/registrar` (exemplo) via `register`.
3. Backend cria usuário e retorna dados essenciais; cookie/token de sessão setado.
4. Front executa auto-login (estado atualizado) e mostra toast de boas-vindas.

### Fluxo de Login
1. POST `/auth/login` com credenciais.
2. Em caso de sucesso: cookie + dados do usuário via `/me` (ou retorno direto). Contexto atualiza estado; exibe toast.
3. Erros exibidos com mensagem normalizada vinda do serviço.

### Fluxo de Criação de Evento
1. Usuário acessa página de criação (futuramente verificada se autenticado).
2. `EventForm` valida campos localmente (nome, data, etc.).
3. POST `/events/events` (ou endpoint configurado) envia JSON com dados do evento (e local/organizador se aplicável).
4. Em sucesso: toast + invalidação de query `listEvents` (React Query) -> refetch -> UI atualiza listagem.
5. Em erro: exibe mensagem de validação ou erro de rede.

### Fluxo de Listagem de Eventos
1. Página monta hook de React Query (`useQuery(['events'], fetchEvents)`).
2. GET `/events/events` retorna coleção agregada (evento + local + organizador).
3. Cache local evita recarregamentos redundantes até invalidação.

### Tratamento de Erros e UX
- Erros normalizados em interceptors ou callbacks; mensagens claras no toast.
- Loading states geridos por React Query (ex. spinners condicionais).
- Formulários bloqueiam submit duplicado durante carregamento.

### Segurança & Sessão
- Cookies (HttpOnly) ou token controlado pelo serviço Auth (abstraído no frontend).
- `refreshUser` permite retomada da sessão após reload do browser.
- Próximo passo (opcional): HOC / componente `ProtectedRoute` para isolar rotas sensíveis.

### Deploy & Networking (EC2)
- Docker Compose unifica: frontend, nginx, auth, events.
- Rede interna Docker para comunicação por nomes de serviço; apenas Nginx exposto (porta 80/443).
- Frontend referencia endpoints relativos (`/auth/...`, `/events/...`) simplificando configurações de ambiente.

### Principais Arquivos (Frontend)
- `src/contexts/AuthContext.tsx`: estado e operações de autenticação.
- `src/lib/axios.ts`: configuração dos clientes Axios.
- `src/api/auth.ts` / `src/api/events.ts`: funções de acesso a endpoints.
- `src/components/events/EventForm.tsx`: criação de eventos e invalidação de cache.
- `src/pages/LoginPage.tsx`, `RegisterPage.tsx`, `CreateEventPage.tsx`: telas principais.

---

## Script de Vídeo (Demonstração MVP)

Duração estimada: 5–6 minutos
Formato: Gravação de tela + narração (português). Mostrar terminal (deploy), navegador (fluxos) e rápida visão do código.

### Roteiro Detalhado
1. Abertura (0:00 – 0:30)
   - Tela: Slide ou README rápido.
   - Narração: Objetivo do MVP (auth + eventos) e arquitetura em microserviços com Nginx proxy.

2. Arquitetura (0:30 – 1:10)
   - Mostrar docker-compose e nginx.conf rapidamente.
   - Explicar roteamento /auth/ -> FastAPI, /events/ -> Go, frontend servindo SPA.

3. Subindo Serviços na EC2 (1:10 – 1:40)
   - Terminal: `docker compose up -d` (já em execução ou rápido highlight de containers).
   - Mostrar `docker ps` confirmando serviços.

4. Acesso ao Frontend (1:40 – 2:00)
   - Navegador: abrir domínio/IP público.
   - Explicar que todas as chamadas passam pelo mesmo host (simplifica CORS).

5. Registro de Usuário (2:00 – 2:40)
   - Preencher formulário de registro.
   - Mostrar toast de sucesso + usuário logado automaticamente.
   - (Opcional) Mostrar chamada no DevTools Network (`/auth/usuarios/...`).

6. Logout & Login (Opcional se existir) (2:40 – 3:00)
   - Demonstrar retorno à tela de login e reautenticação (ou apenas reforçar sessão mantida se não houver logout).

7. Listagem de Eventos (3:00 – 3:30)
   - Navegar para a listagem (Home). Mostrar eventos existentes.
   - Explicar agregação (evento + local + organizador) em uma única resposta.

8. Criação de Evento (3:30 – 4:30)
   - Abrir página de criação.
   - Preencher campos (nome, data, descrição, local, organizador se aplicável).
   - Submeter: mostrar toast de sucesso.
   - Voltar para a listagem: novo evento aparece (refetch automático via React Query).
   - Mostrar rapidamente a chamada POST e a chamada subsequente GET no Network.

9. Código (Curto) (4:30 – 5:00)
   - Mostrar `AuthContext.tsx` (refreshUser + login + register) e `EventForm.tsx` (mutação + invalidação de cache).

10. Encerramento (5:00 – 5:30)
    - Reforçar: arquitetura modular, fácil escalabilidade, base pronta para novas features (proteção de rotas, filtros, etc.).
    - Próximos passos possíveis.

