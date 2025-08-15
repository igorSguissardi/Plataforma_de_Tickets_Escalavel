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
  - Camada de Aplicação/Serviços: concentra as regras de negócio (registro, autenticação, redefinição de senha, endereços) e orquestra integrações.# Documentação dos Microsserviços (geralzão)

Este documento apresenta, de forma simples e direta, os dois serviços principais do backend: Eventos e Autenticação (Auth). A ideia é explicar o que cada um resolve, quais são os dados e fluxos principais, e dar um panorama da arquitetura e estratégias usadas, sem entrar em detalhes muito técnicos ou listagem de endpoints.

---

