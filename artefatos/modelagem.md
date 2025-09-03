# Modelagem do Sistema - Casos de Uso do Comprador

A modelagem de casos de uso é uma técnica fundamental para especificar os requisitos funcionais de um sistema de software. Este artefato apresenta o diagrama de casos de uso e suas descrições detalhadas para o sistema PulseStage, focando na perspectiva do comprador de ingressos.

## 1. Diagrama de Casos de Uso

![Diagrama de Casos de Uso - Comprador](./../assets/modelagem/comprador_uml.png)

## 2. Descrições dos Casos de Uso

### 2.1 UC1 - Visualizar Eventos

**Escopo:** Sistema PulseStage  
**Nível:** Objetivo do usuário  
**Atores:** Comprador  
**Interessados e interesses:**  
- **Comprador:** Deseja visualizar eventos disponíveis e obter informações para decisão de compra.
- **Empresa:** Deseja apresentar eventos de forma atrativa para aumentar conversões.

**Pré-condições:** Nenhuma (usuário pode visualizar eventos sem estar logado).  
**Pós-condições:** Comprador visualiza lista de eventos disponíveis com informações completas.  

**Fluxo Básico:**  
1. Comprador acessa a página inicial do sistema.  
2. Sistema exibe lista de eventos disponíveis com informações básicas.  
3. Comprador pode navegar pela lista ou usar filtros de busca.  
4. Sistema apresenta resultados filtrados conforme critérios selecionados.  
5. Comprador seleciona um evento para visualizar detalhes.  
6. Sistema exibe informações completas do evento selecionado.  

**Fluxos alternativos:**  
- **1a. Comprador usa barra de pesquisa:** Sistema realiza busca em tempo real e apresenta resultados.  
- **1b. Comprador aplica filtros:** Sistema aplica filtros e atualiza lista de eventos.  
- **1c. Nenhum evento encontrado:** Sistema exibe mensagem e sugere critérios alternativos.  

**Requisitos especiais:** Interface responsiva, tempo de carregamento < 2s, suporte a paginação.  
**Lista de variantes:** Busca por texto livre ou filtros específicos, ordenação por relevância/data/preço.  
**Frequência de ocorrência:** Alta (várias vezes por dia durante navegação).  
**Problemas em aberto:** Otimização de busca para eventos similares, estratégia de cache para performance.  

---

### 2.2 UC2 - Entrar em Fila Virtual

**Escopo:** Sistema PulseStage  
**Nível:** Objetivo do usuário  
**Atores:** Comprador  
**Interessados e interesses:**  
- **Comprador:** Deseja entrar em fila virtual para eventos de alta demanda e receber feedback sobre posição e tempo estimado.
- **Empresa:** Deseja gerenciar picos de acesso de forma ordenada, evitando sobrecarga do sistema.

**Pré-condições:** Comprador está autenticado no sistema.  
**Pós-condições:** Comprador é posicionado na fila virtual e recebe informações sobre sua posição e tempo estimado.  

**Fluxo Básico:**  
1. Comprador seleciona evento com alta demanda.  
2. Sistema verifica se há fila virtual ativa para o evento.  
3. Sistema adiciona comprador à fila virtual.  
4. Sistema atribui posição na fila ao comprador.  
5. Sistema exibe posição atual e tempo estimado de espera.  
6. Sistema notifica comprador quando for sua vez de comprar.  

**Fluxos alternativos:**  
- **2a. Evento não possui fila virtual:** Sistema direciona comprador para compra direta.  
- **2b. Comprador já está na fila:** Sistema informa posição atual e tempo estimado.  
- **2c. Fila virtual está cheia:** Sistema oferece opção de entrar em lista de espera.  

**Requisitos especiais:** Suporte a 100.000 usuários simultâneos, atualização em tempo real (10s), notificações push.  
**Lista de variantes:** Ativação automática/manual, posição por ordem de chegada ou prioridade, cálculo de tempo baseado em histórico.  
**Frequência de ocorrência:** Média (durante lançamentos de eventos de alta demanda).  
**Problemas em aberto:** Sistema de prioridade para usuários premium, detecção e bloqueio de bots na fila.  

---

### 2.3 UC3 - Comprar Ingressos

**Escopo:** Sistema PulseStage  
**Nível:** Objetivo do usuário  
**Atores:** Comprador  
**Interessados e interesses:**  
- **Comprador:** Deseja comprar ingressos de forma rápida, segura e com confirmação imediata da transação.
- **Empresa:** Deseja maximizar conversões, garantir segurança das transações e fornecer experiência de compra fluida.
- **Organizador:** Deseja vender ingressos de forma eficiente e receber confirmações de vendas em tempo real.

**Pré-condições:** Comprador está autenticado e, se necessário, posicionado em fila virtual.  
**Pós-condições:** Ingressos são reservados, pagamento é processado e comprador recebe confirmação e ingressos digitais.  

**Fluxo Básico:**  
1. Comprador seleciona evento e tipo de ingresso desejado.  
2. Sistema verifica disponibilidade dos ingressos selecionados.  
3. Sistema adiciona ingressos ao carrinho do comprador.  
4. Comprador revisa itens no carrinho e aplica cupons de desconto (se houver).  
5. Sistema calcula valor total com impostos e taxas.  
6. Comprador seleciona método de pagamento.  
7. Sistema processa pagamento através do gateway de pagamento.  
8. Sistema confirma transação e reserva ingressos.  
9. Sistema envia ingressos digitais por e-mail.  
10. Sistema exibe confirmação de compra com detalhes da transação.  

**Fluxos alternativos:**  
- **3a. Ingressos indisponíveis:** Sistema sugere alternativas similares ou próximas datas.  
- **3b. Pagamento rejeitado:** Sistema solicita método de pagamento alternativo.  
- **3c. Timeout na transação:** Sistema libera reserva temporária e solicita nova tentativa.  
- **3d. Aplicação de cupom de desconto:** Sistema valida cupom e recalcula valor total.  

**Requisitos especiais:** Processamento de pagamentos < 30s, reserva temporária por 10min, integração com múltiplos gateways, sistema anti-fraude.  
**Lista de variantes:** Métodos de pagamento variam conforme evento/organizador, cupons com regras específicas, taxas variam conforme localização.  
**Frequência de ocorrência:** Média (várias vezes por mês para usuários ativos).  
**Problemas em aberto:** Sistema de reserva para grupos, sincronização de estoque em tempo real.  

---

### 2.4 UC4 - Gerenciar Carrinho

**Escopo:** Sistema PulseStage  
**Nível:** Sub-função  
**Atores:** Comprador  
**Interessados e interesses:**  
- **Comprador:** Deseja gerenciar itens no carrinho, adicionar/remover ingressos e visualizar total da compra.
- **Empresa:** Deseja facilitar processo de compra e reduzir abandono do carrinho.

**Pré-condições:** Comprador está autenticado no sistema.  
**Pós-condições:** Carrinho é atualizado conforme ações do comprador.  

**Fluxo Básico:**  
1. Comprador visualiza itens atuais no carrinho.  
2. Sistema exibe lista de ingressos, quantidades e valores.  
3. Comprador pode modificar quantidades ou remover itens.  
4. Sistema atualiza total do carrinho em tempo real.  
5. Comprador pode salvar carrinho para compra posterior.  

**Fluxos alternativos:**  
- **4a. Remoção de item do carrinho:** Sistema solicita confirmação e remove item após confirmação.  
- **4b. Alteração de quantidade:** Sistema verifica disponibilidade e atualiza valor total.  
- **4c. Carrinho expira:** Sistema notifica expiração e oferece opção de restauração.  

**Requisitos especiais:** Persistência por 30min, atualizações em tempo real, sincronização entre dispositivos.  
**Lista de variantes:** Compartilhamento entre usuários, sugestões de itens complementares.  
**Frequência de ocorrência:** Alta (durante processo de compra).  
**Problemas em aberto:** Carrinho compartilhado para compras em grupo, estratégia para sugestões complementares.  

---

### 2.5 UC5 - Visualizar Meus Ingressos

**Escopo:** Sistema PulseStage  
**Nível:** Objetivo do usuário  
**Atores:** Comprador  
**Interessados e interesses:**  
- **Comprador:** Deseja visualizar histórico de compras, detalhes dos ingressos e status das transações.
- **Empresa:** Deseja fornecer transparência sobre compras e facilitar acesso aos ingressos.

**Pré-condições:** Comprador está autenticado no sistema.  
**Pós-condições:** Comprador visualiza lista completa de ingressos adquiridos.  

**Fluxo Básico:**  
1. Comprador acessa seção "Meus Ingressos".  
2. Sistema exibe lista de todos os ingressos adquiridos.  
3. Sistema apresenta informações detalhadas de cada ingresso (evento, data, local, assento).  
4. Comprador pode filtrar ingressos por status, data ou evento.  
5. Comprador pode baixar ingressos em formato digital.  

**Fluxos alternativos:**  
- **5a. Filtro por status:** Sistema aplica filtro e atualiza lista.  
- **5b. Download de ingresso:** Sistema gera e disponibiliza arquivo digital.  
- **5c. Nenhum ingresso encontrado:** Sistema sugere eventos disponíveis para compra.  

**Requisitos especiais:** Exibição em ordem cronológica, busca por nome/data, validade offline de ingressos digitais.  
**Lista de variantes:** Exibição em lista ou cards visuais, opção de compartilhamento.  
**Frequência de ocorrência:** Média (várias vezes por mês para consulta).  
**Problemas em aberto:** Sistema de transferência entre usuários, validação offline de ingressos digitais.  

---

### 2.6 UC6 - Autenticar-se

**Escopo:** Sistema PulseStage  
**Nível:** Sub-função  
**Atores:** Comprador  
**Interessados e interesses:**  
- **Comprador:** Deseja acessar funcionalidades restritas do sistema de forma segura.
- **Empresa:** Deseja garantir segurança do sistema e identificar usuários para personalização.

**Pré-condições:** Comprador possui conta registrada no sistema.  
**Pós-condições:** Comprador é autenticado e pode acessar funcionalidades restritas.  

**Fluxo Básico:**  
1. Comprador acessa página de login.  
2. Comprador insere e-mail e senha.  
3. Sistema valida credenciais fornecidas.  
4. Sistema verifica se conta está ativa.  
5. Sistema gera token de autenticação JWT.  
6. Sistema redireciona comprador para área logada.  

**Fluxos alternativos:**  
- **6a. Credenciais inválidas:** Sistema oferece opção de recuperação de senha.  
- **6b. Conta bloqueada:** Sistema solicita verificação de e-mail ou telefone.  
- **6c. Múltiplas tentativas de login:** Sistema implementa rate limiting e solicita CAPTCHA.  

**Requisitos especiais:** Autenticação < 3s, rate limiting (5 tentativas/min), tokens JWT expiram em 30min, senhas com hash bcrypt.  
**Lista de variantes:** Login com Google/Facebook/Apple, autenticação de dois fatores, "Lembrar-me" para sessões persistentes.  
**Frequência de ocorrência:** Alta (diariamente para usuários ativos).  
**Problemas em aberto:** Autenticação biométrica para dispositivos móveis, detecção de login suspeito.  

---

### 2.7 UC7 - Recuperar Senha

**Escopo:** Sistema PulseStage  
**Nível:** Sub-função  
**Atores:** Comprador  
**Interessados e interesses:**  
- **Comprador:** Deseja recuperar acesso à conta de forma segura e rápida.
- **Empresa:** Deseja reduzir suporte relacionado a problemas de acesso.

**Pré-condições:** Comprador possui conta registrada no sistema.  
**Pós-condições:** Comprador recebe instruções para redefinição de senha.  

**Fluxo Básico:**  
1. Comprador acessa página "Esqueci minha senha".  
2. Comprador insere e-mail associado à conta.  
3. Sistema verifica se e-mail existe no sistema.  
4. Sistema gera token único de recuperação.  
5. Sistema envia e-mail com link de recuperação.  
6. Comprador acessa link do e-mail.  
7. Sistema valida token de recuperação.  
8. Comprador define nova senha.  
9. Sistema atualiza senha e invalida token.  
10. Sistema confirma alteração e redireciona para login.  

**Fluxos alternativos:**  
- **7a. E-mail não encontrado:** Sistema oferece opção de cadastro de nova conta.  
- **7b. Token expirado:** Sistema oferece nova solicitação de recuperação.  
- **7c. Nova senha muito fraca:** Sistema solicita senha mais forte.  

**Requisitos especiais:** Token expira em 1h, e-mail enviado em < 5min, nova senha atende critérios de segurança, registro de tentativas para auditoria.  
**Lista de variantes:** Recuperação via SMS, perguntas de segurança para verificação adicional.  
**Frequência de ocorrência:** Baixa (ocasionalmente para usuários que esquecem senha).  
**Problemas em aberto:** Recuperação sem acesso ao e-mail, prevenção de abuso do sistema.  

---

### 2.8 UC8 - Atualizar Perfil

**Escopo:** Sistema PulseStage  
**Nível:** Objetivo do usuário  
**Atores:** Comprador  
**Interessados e interesses:**  
- **Comprador:** Deseja manter informações pessoais atualizadas e configurar preferências.
- **Empresa:** Deseja ter dados precisos dos usuários para personalização e comunicação.

**Pré-condições:** Comprador está autenticado no sistema.  
**Pós-condições:** Perfil do comprador é atualizado com novas informações.  

**Fluxo Básico:**  
1. Comprador acessa seção "Meu Perfil".  
2. Sistema exibe informações atuais do perfil.  
3. Comprador seleciona informações para edição.  
4. Comprador modifica dados desejados.  
5. Sistema valida novos dados inseridos.  
6. Sistema salva alterações no perfil.  
7. Sistema confirma atualização bem-sucedida.  

**Fluxos alternativos:**  
- **8a. Validação de dados falha:** Sistema exibe mensagens de erro específicas e solicita correção.  
- **8b. Alteração de e-mail:** Sistema envia e-mail de verificação para novo endereço.  
- **8c. Alteração de senha:** Sistema solicita senha atual para confirmação e valida força da nova senha.  

**Requisitos especiais:** Salvamento automático ou com confirmação, validação de formato e unicidade de dados críticos, verificação adicional para alterações sensíveis, histórico de alterações para auditoria.  
**Lista de variantes:** Upload de foto de perfil, configuração de preferências de notificação, sincronização com redes sociais.  
**Frequência de ocorrência:** Baixa (ocasionalmente para atualizações de dados).  
**Problemas em aberto:** Verificação de identidade para alterações críticas, sincronização de dados entre dispositivos.  

---

## 3. Considerações Finais

Esta modelagem de casos de uso representa a visão completa do sistema PulseStage do ponto de vista do comprador, cobrindo todas as funcionalidades essenciais para navegação, autenticação, compra e gestão de perfil. Cada caso de uso foi detalhado seguindo o padrão estabelecido, garantindo clareza na compreensão dos requisitos e facilitando a implementação técnica posterior.

Os casos de uso foram priorizados considerando a criticidade para o negócio, sendo UC3 (Comprar Ingressos) o mais complexo e central, seguido pelos demais que suportam e complementam essa funcionalidade principal.

---

<sup>Fonte: Material produzido pelos autores (2025)</sup>