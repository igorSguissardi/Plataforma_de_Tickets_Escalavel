# Modelagem do Sistema PulseStage - Documentação Completa

Esta documentação consolida todos os aspectos da modelagem do sistema PulseStage, incluindo casos de uso, diagramas de classes e diagramas de sequência de todos os microsserviços que compõem a arquitetura da plataforma.


# 1. Casos de Uso do Comprador

Este artefato modela o comportamento do sistema a partir da ótica do comprador, utilizando o estilo completo de casos de uso (Cockburn). O foco é ser conciso e objetivo.

## 1.1. Diagrama de Casos de Uso - Comprador

<br>
<div align="center">
    <sub>Figura 1.1 - Diagrama de Casos de Uso do Comprador</sub>
    <br>
    <img src="./../assets/modelagem/comprador_uml.png" width="100%" alt="Diagrama de Casos de Uso — Comprador">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

## 1.2. Catálogo de Casos de Uso - Comprador

As descrições seguem a estrutura: **Escopo; Nível; Atores; Interessados e interesses; Pré-condições; Garantias de sucesso (Pós-condições); Cenário de sucesso principal (Fluxo Básico); Extensões (fluxos alternativos e de exceção, referenciados ao passo); Requisitos especiais; Lista de variantes tecnológicas e de dados; Frequência de ocorrência; Problemas em aberto.**

### 1.2.1. UC1 — Visualizar Eventos

- **Escopo:** Sistema PulseStage
- **Nível:** Objetivo do usuário
- **Atores:** Comprador
- **Interessados e interesses:**

  - Comprador: descobrir eventos e decidir compra
  - Empresa: maximizar conversão com vitrine clara e responsiva

- **Pré-condições:** Nenhuma (acesso público)
- **Garantias de sucesso:** Lista de eventos exibida; filtros aplicados persistem na navegação

#### Cenário de Sucesso Principal

1. Comprador acessa a home
2. Sistema lista eventos com informações básicas
3. Comprador aplica busca/filtros
4. Sistema atualiza a lista
5. Comprador abre detalhes de um evento
6. Sistema exibe detalhes completos

#### Extensões

- 1a. Falha de rede: Sistema informa indisponibilidade e oferece tentar novamente
- 2a. Nenhum evento cadastrado: Sistema exibe mensagem e sugestões
- 3a. Filtros inválidos: Sistema normaliza/remove filtro e informa usuário
- 5a. Evento removido: Sistema retorna à lista com aviso “evento indisponível”

#### Requisitos Especiais

- p95 de carregamento ≤ 2 s
- Paginação
- Acessível e responsivo (WCAG AA)

#### Lista de Variantes

- Estratégias de ordenação (relevância/data/preço)
- Cache de listagem

#### Frequência de Ocorrência

- Alta (navegação recorrente)

#### Problemas em Aberto

- Similaridade/busca aproximada
- Política de cache

---

### 1.2.2. UC2 — Entrar em Fila Virtual

- **Escopo:** Sistema PulseStage
- **Nível:** Objetivo do usuário
- **Atores:** Comprador
- **Interessados e interesses:**

  - Comprador: organização justa do acesso, posição e tempo estimado claros
  - Empresa: controlar picos sem queda e reduzir ansiedade do usuário

- **Pré-condições:** Usuário autenticado
- **Garantias de sucesso:** Usuário enfileirado com posição/ETA visíveis; sessão vinculada ao lugar na fila

#### Cenário de Sucesso Principal

1. Comprador seleciona evento de alta demanda
2. Sistema verifica estado da fila
3. Sistema adiciona o comprador e define posição
4. Sistema exibe posição e tempo estimado
5. Sistema notifica quando for a vez de comprar

#### Extensões

- 2a. Sem fila ativa: Sistema direciona ao fluxo de compra direto (UC3)
- 3a. Usuário já na fila: Sistema apenas exibe posição atual
- 3b. Fila cheia: Sistema oferece lista de espera e notifica quando abrir vaga
- 4a. Perda de sessão: Sistema reata posição por token seguro; se impossível, informa e reencaminha ao início
- 5a. Notificação falha: Sistema mantém polling a cada 10 s

#### Requisitos Especiais

- Suportar 50.000 usuários
- Atualização ≤ 10 s
- Antifraude/bot

#### Lista de Variantes

- Prioridade (premium/ordem de chegada)
- Cálculo de ETA por throughput histórico

#### Frequência de Ocorrência

- Média (lançamentos)

#### Problemas em Aberto

- Critérios de prioridade
- Transparência anti-bot

---

### 1.2.3. UC3 — Comprar Ingressos

- **Escopo:** Sistema PulseStage
- **Nível:** Objetivo do usuário
- **Atores:** Comprador
- **Interessados e interesses:**

  - Comprador: rapidez, segurança e confirmação imediata
  - Empresa: maximizar conversão, evitar overselling e fraudes
  - Organizador: visibilidade de vendas em tempo real

- **Pré-condições:** Autenticado; quando aplicável, liberado pela fila (UC2)
- **Garantias de sucesso:** Ingressos reservados/emitidos de acordo com estoque; recibo/ingresso enviado ao usuário; nenhuma venda acima da capacidade

#### Cenário de Sucesso Principal

1. Comprador escolhe evento e tipo/quantidade
2. Sistema verifica disponibilidade e bloqueia reserva temporária
3. Itens são adicionados ao carrinho
4. Comprador revisa itens e insere cupom
5. Sistema calcula total (taxas/impostos)
6. Comprador escolhe método de pagamento
7. Sistema processa pagamento no gateway
8. Sistema confirma transação e efetiva a emissão
9. Sistema envia ingressos digitais (e-mail) e exibe confirmação

#### Extensões

- 2a. Indisponível/estoque insuficiente: Sistema informa e sugere alternativas
- 2b. Conflito de concorrência (último ingresso): Sistema confirma apenas uma transação; outra retorna falha consistente (RNF10)
- 4a. Cupom inválido/expirado: Sistema rejeita cupom e mantém total
- 6a. Método indisponível: Sistema oferece alternativas
- 7a. Timeout/erro gateway: Sistema reverte reserva ou reprocessa idempotente; informa status pendente
- 7b. Pagamento rejeitado: Sistema mantém carrinho e permite tentar novamente
- 8a. Falha de confirmação após débito: Sistema registra como “pendente” e reconcilia via webhook; usuário informado
- 9a. Falha no envio de e-mail: Sistema enfileira para reenvio e disponibiliza download em “Meus Ingressos”

#### Requisitos Especiais

- p95 ≤ 1 min no pagamento
- Reserva 30 min
- Idempotência
- Controle transacional contra overselling
- Logs de auditoria

#### Lista de Variantes

- Pix/cartão/boleto
- Cupons por regra
- Parcelamento

#### Frequência de Ocorrência

- Média

#### Problemas em Aberto

- Compra em grupo
- Sincronização multi-dispositivo em tempo real

---

### 1.2.4. UC4 — Gerenciar Carrinho

- **Escopo:** Sistema PulseStage
- **Nível:** Sub-função
- **Atores:** Comprador
- **Interessados e interesses:**

  - Comprador: controle dos itens e do total
  - Empresa: reduzir abandono e fraudes

- **Pré-condições:** Autenticado
- **Garantias de sucesso:** Carrinho persistido e consistente

#### Cenário de Sucesso Principal

1. Comprador abre o carrinho
2. Sistema exibe itens/quantidades/valores
3. Comprador altera quantidades ou remove itens
4. Sistema atualiza total em tempo real
5. Comprador salva carrinho para posterior

#### Extensões

- 3a. Excede limite por usuário: Sistema bloqueia e informa regra
- 4a. Disponibilidade mudou: Sistema sincroniza estoque e ajusta itens
- 5a. Carrinho expira (30 min de reserva): Sistema remove reservas e notifica
- 5b. Edição concorrente em outro dispositivo: Sistema pergunta qual estado manter

#### Requisitos Especiais

- Persistência 30 min
- Sincronização
- Versionamento otimista

#### Lista de Variantes

- Estratégia de storage (cookie/localStorage/servidor)

#### Frequência

- Alta (no fluxo de compra)

#### Problemas em Aberto

- Carrinho compartilhado

---

### 1.2.5. UC5 — Visualizar Meus Ingressos

- **Escopo:** Sistema PulseStage
- **Nível:** Objetivo do usuário
- **Atores:** Comprador
- **Interessados e interesses:**

  - Comprador: acesso rápido aos ingressos e histórico
  - Empresa: transparência e redução de chamados

- **Pré-condições:** Autenticado
- **Garantias de sucesso:** Lista exibida; arquivo disponível para download

#### Cenário de Sucesso Principal

1. Comprador acessa “Meus Ingressos”
2. Sistema lista ingressos
3. Comprador filtra por evento/data/status
4. Sistema aplica filtros
5. Comprador baixa o ingresso digital

#### Extensões

- 2a. Nenhum ingresso: Sistema exibe estado vazio e sugere eventos
- 5a. Falha de download: Sistema oferece reenvio por e-mail/novo link

#### Requisitos Especiais

- Ordenação cronológica
- QR Code válido
- Opção offline

#### Lista de Variantes

- Formatos de arquivo (PDF/PKPass)

#### Frequência

- Média

#### Problemas em Aberto

- Transferência de titularidade

---

### 1.2.6. UC6 — Autenticar-se

- **Escopo:** Sistema PulseStage
- **Nível:** Sub-função
- **Atores:** Comprador
- **Interessados e interesses:**

  - Comprador: acesso seguro e rápido
  - Empresa: proteção de dados e contas

- **Pré-condições:** Conta existente
- **Garantias de sucesso:** Sessão autenticada; token JWT emitido

#### Cenário de Sucesso Principal

1. Comprador abre a página de login
2. Informa e-mail e senha
3. Sistema valida credenciais
4. Sistema verifica status da conta
5. Sistema emite JWT e redireciona

#### Extensões

- 3a. Credenciais inválidas: Sistema informa erro e oferece recuperação (UC7)
- 4a. Conta bloqueada: Solicitar verificação adicional

#### Frequência

- Alta (diária)

#### Problemas em Aberto

- Detecção de login suspeito

---

### 1.2.7. UC7 — Recuperar Senha

- **Escopo:** Sistema PulseStage
- **Nível:** Sub-função
- **Atores:** Comprador
- **Interessados e interesses:**

  - Comprador: retomada rápida do acesso
  - Empresa: redução de suporte

- **Pré-condições:** Conta registrada
- **Garantias de sucesso:** Link enviado e redefinição concluída

#### Cenário de Sucesso Principal

1. Comprador solicita recuperação
2. Informa e-mail
3. Sistema valida existência e gera token
4. Sistema envia e-mail com link
5. Comprador acessa link
6. Sistema valida token
7. Comprador define nova senha
8. Sistema confirma e encerra sessões anteriores

#### Extensões

- 3a. E-mail não cadastrado: Sistema informa e sugere cadastro
- 4a. E-mail não entregue: Sistema permite reenviar
- 6a. Token expirado/inválido: Sistema oferece gerar novo token
- 7a. Senha fraca/igual à anterior: Sistema solicita nova senha forte

#### Requisitos Especiais

- Token expira em 1 h
- Trilhas de auditoria
- Proteção contra brute-force

#### Frequência

- Baixa

#### Problemas em Aberto

- Políticas de complexidade por contexto

---

### 1.2.8. UC8 — Atualizar Perfil

- **Escopo:** Sistema PulseStage
- **Nível:** Objetivo do usuário
- **Atores:** Comprador
- **Interessados e interesses:**

  - Comprador: manter dados corretos e preferências
  - Empresa: dados de contato confiáveis

- **Pré-condições:** Autenticado
- **Garantias de sucesso:** Perfil atualizado e auditado

#### Cenário de Sucesso Principal

1. Comprador acessa “Meu Perfil”
2. Sistema exibe dados atuais
3. Comprador edita campos
4. Sistema valida dados
5. Sistema salva alterações
6. Sistema confirma atualização

#### Extensões

- 4a. Validação falha: Sistema sinaliza campos e não salva
- 5a. Alteração de e-mail: Sistema envia verificação e aplica após confirmação
- 5b. Alteração de senha: Solicitar senha atual e regras de força
- 5c. Conflito de versão (edição concorrente): Sistema solicita recarregar dados

#### Requisitos Especiais

- Histórico de alterações sensíveis
- Verificação adicional
- Proteção de PII

#### Lista de Variantes

- Foto de perfil
- Preferências de notificação
- Sincronização social

#### Frequência

- Baixa

#### Problemas em Aberto

- Processo de verificação de identidade avançado

---

## 1.3. Observações Finais

Os casos de uso priorizam a experiência em picos (fila, reserva e compra) e os RNFs críticos do projeto (desempenho, disponibilidade, integridade e antifraude). O UC3 permanece como fluxo central de negócio.

---

# 2. Casos de Uso do Organizador

Este artefato modela o comportamento do sistema sob a ótica do **organizador** de eventos (estilo completo de Cockburn). Inclui descrições completas dos casos de uso.

## 2.1. Diagrama de Casos de Uso - Organizador

<br>
<div align="center">
    <sub>Figura 2.1 - Diagrama de Casos de Uso do Organizador</sub>
    <br>
    <img src="./../assets/modelagem/organizador_uml.png" width="100%" alt="Diagrama de Casos de Uso — Organizador">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

## 2.2. Catálogo de Casos de Uso - Organizador

As seções seguem **Cockburn**: _Escopo; Nível; Atores; Interessados e interesses; Pré-condições; Pós-condições; Fluxo Básico; Fluxos alternativos/exceções; Requisitos especiais; Lista de variantes; Frequência; Problemas em aberto_.

### 2.2.1. UC-O0 — Autenticar-se

- **Escopo:** Sistema PulseStage
- **Nível:** Sub-função
- **Atores:** Organizador
- **Interessados e interesses:**

  - Organizador: acessar o painel com segurança e rapidez
  - Empresa: proteger dados e permissões

- **Pré-condições:** Conta de organizador existente
- **Pós-condições:** Sessão autenticada; token JWT emitido com perfil/roles

#### Fluxo Básico

1. Organizador abre a página de login
2. Informa e-mail e senha
3. Sistema valida credenciais
4. (Opcional) Sistema solicita 2FA
5. Sistema emite JWT e redireciona ao painel

#### Extensões

- 3a. Credenciais inválidas: informar erro e oferecer recuperação de acesso
- 4a. 2FA falhou/expirou: permitir reenviar código; registrar tentativa
- 3b. Conta bloqueada/inativa: solicitar verificação adicional

#### Requisitos Especiais

- Rate-limit para login
- Captcha adaptativo
- Suporte a 2FA
- Logs de auditoria
- RBAC/ABAC

#### Lista de Variantes

- SSO (Google/Microsoft)
- Magic link/passwordless
- Recuperação por e-mail/SMS

#### Frequência

- Alta

#### Problemas em Aberto

- Política de senha e exigência de 2FA por papel

---

### 2.2.2. UC-O1 — Criar/Editar Evento

- **Escopo:** Sistema PulseStage
- **Nível:** Objetivo do usuário
- **Atores:** Organizador
- **Interessados e interesses:**

  - Organizador: cadastrar eventos com rapidez, sem inconsistências
  - Empresa: catálogo íntegro; eventos bem descritos aumentam conversão

- **Pré-condições:** Organizador autenticado (UC-O0)
- **Pós-condições:** Evento salvo em rascunho ou atualizado com nova versão

#### Fluxo Básico

1. Organizador acessa “Meus eventos” e escolhe Criar ou Editar
2. Sistema exibe formulário (título, local, datas, imagem, descrição, políticas)
3. Organizador preenche/edita campos obrigatórios
4. Sistema valida dados e salva rascunho
5. Sistema sugere Configurar Tipos/Lotes (UC-O2)

#### Alternativos/Exceções

- 3a. Campo obrigatório ausente/arquivo inválido: sistema destaca campos e impede salvar
- 4a. Conflito de edição concorrente: sistema solicita recarregar e mesclar
- 4b. Erro de gravação: sistema mantém rascunho local e oferece tentar novamente

#### Requisitos Especiais

- Versionamento
- Autosave
- Validação de imagem (dimensão/tamanho)

#### Variantes

- Importação por template
- Clonagem de evento

#### Frequência

- Alta (pré-lançamento)

#### Problemas em Aberto

- Regras por tipo de evento (multi-dia etc.)

---

### 2.2.3. UC-O2 — Configurar Tipos/Lotes de Ingresso

- **Escopo:** PulseStage
- **Nível:** Sub-função
- **Atores:** Organizador
- **Interessados e interesses:**

  - Organizador: controle de estoque, preços, limites e janelas
  - Empresa: evitar overselling e incoerências de preço

- **Pré-condições:** Evento em rascunho/existente; autenticado
- **Pós-condições:** Tipos/lotes criados/atualizados, regras persistidas

#### Fluxo Básico

1. Organizador abre Tipos/Lotes do evento
2. Sistema lista tipos existentes e opção Adicionar lote
3. Organizador define nome, estoque, preço, período, limites por CPF, meia/inteira
4. Sistema valida coerência (ex.: períodos não sobrepostos)
5. Sistema salva e atualiza resumo do evento

#### Alternativos/Exceções

- 3a. Estoque total < reservas existentes: bloquear e orientar ajuste
- 3b. Períodos sobrepostos: sugerir correção automática
- 4a. Quota inválida: informar regra (ex.: máx. 4 ingressos/CPF)
- 5a. Há vendas em andamento: criar novo lote em vez de alterar o antigo

#### Requisitos Especiais

- Integridade transacional
- Idempotência ao salvar

#### Variantes

- Cupons/parcelamento
- Taxas repassadas ou absorvidas

#### Frequência

- Média

#### Problemas em Aberto

- Comprovação de meia/PCD

---

### 2.2.4. UC-O3 — Publicar/Despublicar Evento

- **Escopo:** PulseStage
- **Nível:** Objetivo do usuário
- **Atores:** Organizador
- **Interessados e interesses:**

  - Organizador: abrir/fechar vendas no momento certo
  - Empresa: evitar páginas “mortas” e preservar reputação

- **Pré-condições:** Evento válido; ao publicar, possuir ao menos um lote ativo (UC-O2)
- **Pós-condições:** Estado alterado para Publicado (ou Não listado/Despublicado)

#### Fluxo Básico

1. Organizador solicita Publicar
2. Sistema executa pré-check (campos obrigatórios, lotes ativos, datas)
3. Sistema grava Publicado e torna o evento visível na vitrine
4. (Opcional) Recomenda Configurar Fila Virtual (UC-O4)

#### Alternativos/Exceções

- 2a. Pré-check falhou: listar pendências e impedir publicação
- 3a. Janela futura: agendar publicação automática
- 3b. Despublicar: ocultar o evento e pausar vendas

#### Requisitos Especiais

- Auditoria
- Publicação agendada
- Rollback

#### Variantes

- “Não listado” (link direto)

#### Frequência

- Média

#### Problemas em Aberto

- Sync com marketplaces externos

---

### 2.2.5. UC-O4 — Configurar Fila Virtual

- **Escopo:** PulseStage
- **Nível:** Sub-função
- **Atores:** Organizador
- **Interessados e interesses:**

  - Organizador: controlar picos e garantir justiça
  - Empresa: proteger disponibilidade e UX sob alta carga

- **Pré-condições:** Evento publicado ou em pré-lançamento; autenticado
- **Pós-condições:** Regras de fila aplicadas ao evento

#### Fluxo Básico

1. Abrir Fila Virtual do evento
2. Definir capacidade simultânea, janela de abertura e priorização
3. Configurar mensagens de espera e ETA
4. Salvar e ativar política

#### Alternativos/Exceções

- 2a. Parâmetros inválidos: normalizar limites mínimos/máximos
- 4a. Ativação muito próxima da abertura: alertar risco e pedir confirmação

#### Requisitos Especiais

- Atualização ≤ 10s
- Antifraude/bot

#### Variantes

- “Wave releases”
- Fila por lote

#### Frequência

- Média (lançamentos)

#### Problemas em Aberto

- Critérios de prioridade auditáveis

---

### 2.2.6. UC-O5 — Acompanhar Vendas (Dashboard)

- **Escopo:** PulseStage
- **Nível:** Objetivo do usuário
- **Atores:** Organizador
- **Interessados e interesses:**

  - Organizador: visão em tempo real de vendas, receita, conversão e estoque
  - Empresa: transparência e redução de chamados

- **Pré-condições:** Evento existente; autenticado
- **Pós-condições:** Nenhuma — consulta realizada

#### Fluxo Básico

1. Abrir Dashboard do evento
2. Exibir KPIs (vendidos/estoque, receita, aprovação, funil)
3. Filtrar por lote, data, canal
4. Atualizar visualizações
5. (Opcional) Ir para Exportar (UC-O6), Reembolsos (UC-O7) ou Comunicados (UC-O9)

#### Alternativos/Exceções

- 2a. Latência de dados: indicar último refresh e oferecer “Atualizar”
- 3a. Filtro inválido: resetar e informar

#### Requisitos Especiais

- p95 < 2s
- Paginação
- Agregações consistentes

#### Variantes

- Tempo real via WebSocket
- Snapshots por hora

#### Frequência

- Alta

#### Problemas em Aberto

- Granularidade por origem/UTM

---

### 2.2.7. UC-O6 — Exportar Relatórios

- **Escopo:** PulseStage
- **Nível:** Sub-função
- **Atores:** Organizador
- **Interessados e interesses:**

  - Organizador: conciliação financeira e prestação de contas
  - Financeiro: formatos compatíveis com ERP/BI

- **Pré-condições:** Acesso ao dashboard (UC-O5)
- **Pós-condições:** Arquivo gerado e disponível

#### Fluxo Básico

1. Selecionar tipo de exportação (vendas, financeiro, check-in)
2. Definir período/filtros/formato (CSV, XLSX, PDF)
3. Processar e disponibilizar arquivo
4. Baixar ou enviar por e-mail

#### Alternativos/Exceções

- 3a. Volume alto: processamento assíncrono e notificação quando pronto
- 3b. Falha de geração: registrar erro e permitir reprocesso

#### Requisitos Especiais

- Anonimização de PII (LGPD)
- Timezone

#### Variantes

- Entrega em S3/Drive
- Webhooks

#### Frequência

- Média semanal/mensal

#### Problemas em Aberto

- Modelos contábeis por país

---

### 2.2.8. UC-O7 — Gerenciar Reembolsos/Trocas

- **Escopo:** PulseStage
- **Nível:** Objetivo do usuário
- **Atores:** Organizador
- **Interessados e interesses:**

  - Comprador: solução ágil
  - Organizador/Empresa: reduzir chargebacks e manter confiança

- **Pré-condições:** Venda existente; políticas definidas; autenticado
- **Pós-condições:** Solicitação registrada; estado atualizado; integração com Gateway de Pagamentos quando aplicável

#### Fluxo Básico

1. Abrir Reembolsos/Trocas
2. Buscar venda por pedido/CPF/e-mail
3. Ver elegibilidade conforme política
4. Selecionar Reembolsar (total/parcial) ou Gerar troca
5. Registrar solicitação e acionar Gateway
6. Atualizar status e registrar auditoria

#### Alternativos/Exceções

- 3a. Ineligível (fora de prazo): informar política e bloquear
- 5a. Gateway fora do ar: deixar pendente e agendar retentativas com idempotência
- 6a. Divergência contábil: marcar para revisão manual

#### Requisitos Especiais

- Trilhas de auditoria
- Idempotência
- Reconciliação

#### Variantes

- Voucher em vez de estorno
- Retenção de taxa

#### Frequência

- Baixa, porém sensível

#### Problemas em Aberto

- Automação por SLA

---

### 2.2.9. UC-O8 — Gerenciar Equipe e Permissões

- **Escopo:** PulseStage
- **Nível:** Sub-função
- **Atores:** Organizador
- **Interessados e interesses:**

  - Organizador: delegar gestão com segurança
  - Empresa: governança e rastreabilidade

- **Pré-condições:** Autenticado; ser “owner” do evento
- **Pós-condições:** Usuários convidados/roles atualizados

#### Fluxo Básico

1. Acessar Equipe do evento
2. Convidar por e-mail e definir papel (owner, editor, financeiro, check-in)
3. Sistema envia convite e registra pendente
4. Convidado aceita; sistema ativa permissão

#### Alternativos/Exceções

- 3a. E-mail rejeitado: reenviar/alterar
- 4a. Convite expirado: regenerar link
- 4b. Conflito de papéis: política de “mínimo privilégio”

#### Requisitos Especiais

- RBAC/ABAC
- Auditoria

#### Variantes

- Equipes por organização vs por evento

#### Frequência

- Média no início

#### Problemas em Aberto

- Herança de permissões

---

### 2.2.10. UC-O9 — Enviar Comunicados aos Compradores

- **Escopo:** PulseStage
- **Nível:** Objetivo do usuário
- **Atores:** Organizador
- **Interessados e interesses:**

  - Compradores: informações úteis (alterações, logística)
  - Organizador/Empresa: reduzir no-shows e suporte

- **Pré-condições:** Evento com vendas; autenticado
- **Pós-condições:** Comunicação registrada e enviada via Serviço de Notificações

#### Fluxo Básico

1. Abrir Comunicados
2. Segmentar público (todos, lote X, data Y, status Z)
3. Redigir mensagem (assunto, corpo, anexos/links)
4. Validar e mostrar estimativa de alcance
5. Confirmar envio
6. Despachar para o serviço de notificações e exibir relatório de entregas

#### Alternativos/Exceções

- 4a. Conteúdo inválido (URL proibida/HTML malformado): bloquear e orientar
- 6a. Falha parcial de entrega: retentativas e relatório de bounce

#### Requisitos Especiais

- Opt-out
- Limites anti-spam
- Logs

#### Variantes

- E-mail, SMS, push
- Envio imediato vs agendado

#### Frequência

- Média

#### Problemas em Aberto

- Templates aprovados e A/B

---

## 2.3. Observações Finais

- UC-O1→O4 cobrem preparação e abertura; UC-O5→O7 operação e pós-venda; UC-O8/UC-O9 governança e comunicação
- Fluxos contemplam pré-condições, exceções e RNFs (idempotência, auditoria, desempenho, antifraude)

---

## 2.4. Diagrama de Classes - Domínio

Neste diagrama são representadas as principais entidades, suas propriedades e relacionamentos.  
Ele fornece uma visão geral da estrutura de dados do domínio do sistema de gerenciamento de eventos e tickets, destacando como os objetos principais se conectam entre si.

<br>
<div align="center">
    <sub>Figura 2.4 - Diagrama de Classes - Domínio</sub>
    <br>
    <img src="./assets/modelagem/diagrama_dominio.png" width="100%" alt="Diagrama de Classes - Domínio">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

### Entidades Principais

- **Auth**  
  Representa os usuários do sistema (clientes e administradores).  
  Contém informações de autenticação e dados pessoais, como `email`, `cpf`, `phone`, e flags de controle (`is_active`, `is_admin`).  

- **Events**  
  Define os eventos cadastrados no sistema.  
  Contém atributos como `Name`, `Description`, `Event_Date`, `Genre`, `Location` e `Organizer`, além de relacionamentos diretos com ingressos.  

- **Tickets**  
  Modela os ingressos vinculados a um evento.  
  Possui atributos como `TicketTypeId`, `Sector`, `Price`, `Status` e `Type`.  
  Está associado tanto a eventos quanto a reservas.  

- **Booking**  
  Responsável pelo controle de reservas de ingressos.  
  Inclui informações como `Expires_At`, `Created_At` e a relação direta com um ou mais tickets.  

### Relacionamentos

- Um **usuário (Auth)** pode criar e gerenciar **eventos (Events)**.  
- Um **evento (Events)** possui **múltiplos tickets (Tickets)**.  
- Um **ticket (Tickets)** pode estar vinculado a uma ou mais **reservas (Booking)**.  
- Uma **reserva (Booking)** pode agregar múltiplos **tickets (Tickets)** até a data de expiração.  

Essa modelagem garante a consistência do domínio, permitindo escalabilidade para operações de autenticação, gerenciamento de eventos, emissão e controle de ingressos.


# 3. Diagrama de Classes - Events Microservice

## 3.1. Visão Geral

O Events Microservice é responsável por gerenciar eventos na plataforma PulseStage. Implementado em Go, segue a arquitetura Clean Architecture com três camadas principais: HTTP, Business e Data.

### Componentes Principais

- **Controller**: Gerencia endpoints REST usando Gin
- **UseCase**: Concentra a lógica de negócio e orquestração
- **Repository**: Abstrai a camada de persistência
- **Models**: Entidades do domínio
- **DTOs**: Contratos da API

## 3.2. Diagrama de Classes

<br>
<div align="center">
    <sub>Figura 3.1 - Diagrama de Classes - Events Microservice</sub>
    <br>
    <img src="./assets/image.png" width="100%" alt="Diagrama de Classes - Events Microservice">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

## 3.3. Descrição das Classes

### EventController

Gerencia endpoints REST usando Gin, trabalhando exclusivamente com DTOs para isolar a API das estruturas internas. Responsável por receber requisições HTTP e delegar o processamento para a camada de UseCase.

### EventUsecase

Concentra a lógica de negócio, validações e orquestração entre camadas. É o coração da aplicação, processando regras de negócio e coordenando a interação entre Controller e Repository.

### EventRepository

Abstrai a camada de persistência, encapsulando as integrações com DynamoDB e S3. Permite mudanças tecnológicas futuras sem impactar as camadas superiores da aplicação.

### Event (Entidade)

Representa o núcleo do domínio, composta por Location, Organizer e múltiplos Tickets. Esta modelagem reflete as necessidades reais do negócio mantendo integridade referencial.

### DTOs

Servem como contratos da API, permitindo evolução independente entre interface externa e modelo interno. Garantem que mudanças internas não afetem os consumidores da API.

## 3.4. Arquitetura e Tecnologias

A infraestrutura utiliza DynamoDB para dados estruturados e S3 para upload de arquivos, aproveitando características nativas de escalabilidade e performance da AWS. O repository encapsula essas integrações, seguindo os princípios da Clean Architecture.

---

# 4. Diagrama de Classes - Tickets Microservice

## 4.1. Visão Geral

O Tickets Microservice é responsável por gerenciar ingressos no sistema PulseStage. Implementado seguindo uma arquitetura em camadas com separação clara de responsabilidades.

### Componentes Principais

- **Controller**: Interface HTTP para operações com ingressos
- **UseCase**: Lógica de negócio e validações
- **Repository**: Acesso e persistência de dados
- **Models**: Estruturas de dados do domínio
- **DTOs**: Objetos de transferência de dados

## 4.2. Diagrama de Classes

<br>
<div align="center">
    <sub>Figura 4.1 - Diagrama de Classes - Tickets Microservice</sub>
    <br>
    <img src="assets/modelagem/tickets_classes.png" width="100%" alt="Diagrama de Classes - Tickets">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

## 4.3. Descrição das Classes

### TicketController

Porta de entrada do sistema, responsável por receber solicitações externas (criar ingressos, consultar por evento/usuário, processar compras). Atua como mediador das requisições, delegando o processamento para a camada de UseCase.

### TicketUseCase

Centraliza a lógica de negócio do sistema. Interpreta as requisições vindas do Controller e garante que as regras sejam seguidas antes de interagir com o Repository. Transforma entidades de Models em DTOs para retorno adequado.

### TicketRepository

Encapsula o acesso aos dados, fornecendo métodos para persistência e recuperação no banco de dados. Implementa operações como criação de ingressos, busca por evento/usuário e recuperação individual de ingressos.

### Ticket (Model)

Entidade principal do sistema que representa um ingresso, contendo:

- **ID**: Identificador único
- **TicketTypeId**: Tipo de ingresso
- **Sector**: Setor do evento
- **Price**: Preço do ingresso
- **Status**: Disponibilidade para compra
- **EventID**: Evento associado
- **UserID**: Usuário proprietário

### DTOs (Data Transfer Objects)

Estruturas auxiliares para transportar dados entre camadas:

- **order_dto**: Representa uma solicitação de compra
- **ticket_response_dto**: Retorna dados de um ingresso
- **tickets_dto**: Agrupa informações de múltiplos ingressos

## 4.4. Fluxo Geral do Sistema

1. **Controller** recebe requisições externas
2. **UseCase** processa a lógica de negócio e validações
3. **Repository** realiza operações de persistência
4. **Models** estruturam os dados do domínio
5. **DTOs** transportam dados entre as camadas de forma segura

## 4.5. Relacionamentos

O microsserviço possui relações:

- **1:1** com Events (um ingresso pertence a um evento)
- **1:1** com Auth (um ingresso pertence a um usuário)
- **0:n** do lado Auth (um usuário pode ter vários ingressos)
- **1:n** do lado Events (um evento pode ter vários ingressos)

---

# 5. Diagrama de Classes - Email Sender Microservice

## 5.1. Visão Geral

O Email Sender Microservice é responsável pelo envio de notificações por e-mail para os clientes. Implementado como uma função AWS Lambda em Python, utiliza a API externa do SendGrid para garantir a entrega dos e-mails transacionais.

### Componentes Principais

- **Lambda Function**: Função serverless para processamento assíncrono
- **SendGrid API**: Serviço externo para envio de e-mails
- **SQS Queue**: Fila de mensagens para recebimento de eventos
- **Mail Object**: Estrutura de dados do e-mail

## 5.2. Diagrama de Classes

_Seção reservada para diagrama de classes do Email Sender Microservice quando disponível_

## 5.3. Descrição dos Componentes

### Lambda Handler

Função principal que processa eventos da fila SQS, extrai dados da mensagem e constrói o objeto Mail com informações necessárias como remetente, destinatário, assunto e conteúdo HTML.

### SendGrid Integration

Estabelece comunicação com a API do SendGrid através de requisições POST autenticadas, enviando objetos de e-mail formatados para o endpoint `/v3/mail/send`.

### Error Handling

Sistema de tratamento de erros implementado através de blocos try-catch que capturam exceções durante a comunicação com o SendGrid, garantindo robustez operacional.

---

# 6. Diagrama de Classes - Payment Microservice

## 6.1. Visão Geral

O Payment Microservice é responsável por processar transações financeiras utilizando a API do Stripe. Implementado com NestJS, segue a arquitetura hexagonal (Clean Architecture) com separação clara entre camadas de domínio, aplicação e infraestrutura.

### Componentes Principais

- **PaymentController**: Endpoints HTTP para operações de pagamento
- **Use Cases**: Lógica de negócio para criação de payment intents e processamento de webhooks
- **Payment Gateway**: Integração com API do Stripe
- **SQS Gateway**: Envio de mensagens para filas
- **Payment Entity**: Entidade do domínio representando pagamentos

## 6.2. Diagrama de Classes

O diagrama de classes a seguir apresenta a estrutura completa do Payment Microservice, demonstrando a implementação da arquitetura hexagonal com clara separação entre as camadas de domínio, aplicação e infraestrutura. O design permite alta flexibilidade e testabilidade, encapsulando a lógica de negócio no centro e mantendo as dependências externas nas bordas da arquitetura.


<br>
<div align="center">
    <sub>Figura 6.1 - Diagrama de Classes - Payment Microservice</sub>
    <br>
    <img src="assets/modelagem-payment/payment_class_final.png" width="100%" alt="Diagrama de Classes - Payment Microservice">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

### Arquitetura e Camadas

O diagrama ilustra a implementação da **arquitetura hexagonal (Clean Architecture)** com quatro camadas distintas:

#### **Infrastructure Layer (Camada de Infraestrutura)**
- **StripePaymentGateway**: Implementação concreta da integração com a API do Stripe para processamento de pagamentos
- **SqsGateway**: Implementação para envio de mensagens para filas AWS SQS
- **DatabaseModule**: Configuração e conexão com banco de dados PostgreSQL usando TypeORM

#### **Application Layer (Camada de Aplicação)**
- **CreatePaymentIntentUseCase**: Orquestra a criação de payment intents, coordenando domínio e infraestrutura
- **HandleSuccessfulPaymentUseCase**: Processa webhooks de pagamentos bem-sucedidos e dispara eventos
- **PaymentUseCaseModule**: Módulo NestJS que encapsula e configura os casos de uso

#### **Domain Layer (Camada de Domínio)**
- **Payment**: Entidade central do domínio representando pagamentos com regras de negócio
- **PaymentRepository**: Interface (porta) que define contratos para persistência de dados
- **PaymentGateway**: Interface (porta) para integração com provedores de pagamento externos
- **MessageQueue**: Interface (porta) para sistemas de mensageria assíncrona

#### **Auth Layer (Camada de Autenticação)**
- **JwtAuthGuard**: Guard personalizado para validação de tokens JWT
- **AuthModule**: Módulo de autenticação integrado ao sistema principal

### Padrões Arquiteturais Implementados

**Dependency Inversion Principle**: As camadas superiores dependem apenas de abstrações (interfaces), não de implementações concretas.

**Ports and Adapters**: Interfaces (portas) definem contratos, enquanto implementações concretas (adaptadores) residem na camada de infraestrutura.

**Single Responsibility Principle**: Cada classe tem uma responsabilidade bem definida dentro de sua respectiva camada.

**Module Pattern**: Utilização dos módulos do NestJS para organizar e injetar dependências de forma limpa.

## 6.3. Descrição Detalhada dos Componentes

### Infrastructure Layer

#### PaymentController

**Responsabilidade**: Interface HTTP que expõe endpoints REST para operações de pagamento.

**Características Técnicas**:
- Utiliza decorators `@Controller`, `@Post`, `@UseGuards` do NestJS
- Implementa autenticação via `JwtAuthGuard`
- Endpoints principais:
  - `POST /payment-intent`: Criação de payment intents
  - `POST /webhook`: Recebimento de webhooks do Stripe
- Validação de dados de entrada através de DTOs
- Injeção de dependências para casos de uso via constructor injection

#### StripePaymentGateway

**Responsabilidade**: Implementação concreta da integração com a API do Stripe.

**Características Técnicas**:
- Implementa a interface `PaymentGateway` (inversão de dependência)
- Encapsula chamadas para a SDK do Stripe
- Métodos principais:
  - `createPaymentIntent(amount: number, currency: string): PaymentIntent`
  - `confirmPayment(paymentIntentId: string): PaymentIntent`
- Tratamento de exceções específicas do Stripe
- Configuração de webhook endpoints e validação de assinaturas

#### SqsGateway

**Responsabilidade**: Implementação para envio de mensagens para filas AWS SQS.

**Características Técnicas**:
- Implementa a interface `MessageQueue`
- Utiliza SDK da AWS para SQS
- Métodos:
  - `sendMessage(queueUrl: string, message: any): Promise<void>`
  - `sendBatchMessages(queueUrl: string, messages: any[]): Promise<void>`
- Serialização JSON automática de mensagens
- Retry policy e dead letter queue configuration

### Application Layer

#### CreatePaymentIntentUseCase

**Responsabilidade**: Orquestra o processo de criação de payment intents coordenando domínio e infraestrutura.

**Fluxo de Operação**:
1. Valida dados de entrada (amount, currency, userId)
2. Cria payment intent via `PaymentGateway`
3. Instancia entidade `Payment` com dados retornados
4. Persiste no repositório via `PaymentRepository`
5. Retorna dados do payment intent para o cliente

**Características Técnicas**:
- Implementa padrão Command com validação
- Transações de banco de dados para consistência
- Logging estruturado para auditoria
- Tratamento de exceções com rollback automático

#### HandleSuccessfulPaymentUseCase

**Responsabilidade**: Processa webhooks de pagamentos bem-sucedidos e dispara eventos para outros microsserviços.

**Fluxo de Operação**:
1. Valida assinatura do webhook do Stripe
2. Extrai dados do payment intent
3. Atualiza status da entidade `Payment`
4. Envia mensagem para fila SQS notificando sucesso
5. Log de auditoria da transação

**Características Técnicas**:
- Idempotência para evitar processamento duplicado
- Validação de integridade dos dados do webhook
- Padrão Event-Driven Architecture
- Dead letter queue para falhas de processamento

### Domain Layer

#### Payment (Entity)

**Responsabilidade**: Entidade central do domínio representando pagamentos com regras de negócio.

**Atributos Principais**:
- `id`: Identificador único UUID
- `stripePaymentIntentId`: ID do payment intent no Stripe
- `amount`: Valor em centavos (evita problemas de ponto flutuante)
- `currency`: Código de moeda ISO 4217
- `status`: Enum com estados do pagamento
- `userId`: Referência ao usuário proprietário
- `createdAt`, `updatedAt`: Timestamps de auditoria

**Métodos de Domínio**:
- `markAsSuccessful()`: Atualiza status para sucesso com validações
- `markAsFailed(reason: string)`: Marca como falha com motivo
- `canBeRefunded(): boolean`: Regra de negócio para reembolso
- `calculateFee(): number`: Cálculo de taxas aplicáveis

#### Interfaces (Ports)

##### PaymentRepository
- `save(payment: Payment): Promise<Payment>`
- `findById(id: string): Promise<Payment>`
- `findByStripePaymentIntentId(id: string): Promise<Payment>`
- `updateStatus(id: string, status: PaymentStatus): Promise<void>`

##### PaymentGateway
- `createPaymentIntent(request: CreatePaymentIntentRequest): Promise<PaymentIntentResponse>`
- `retrievePaymentIntent(id: string): Promise<PaymentIntentResponse>`
- `confirmPayment(id: string): Promise<PaymentIntentResponse>`

##### MessageQueue
- `sendMessage(queueUrl: string, message: any): Promise<void>`
- `sendBatchMessages(queueUrl: string, messages: any[]): Promise<void>`

### Auth Layer

#### JwtAuthGuard

**Responsabilidade**: Guard customizado para validação de tokens JWT em endpoints protegidos.

**Características Técnicas**:
- Extends `AuthGuard('jwt')` do Passport
- Validação de assinatura e expiração de tokens
- Extração de claims do usuário (userId, roles)
- Integração com context do NestJS para injeção de dados do usuário

### Configuração e Módulos

#### PaymentModule
- Configuração principal do módulo de pagamentos
- Registro de providers (controllers, use cases, gateways)
- Configuração de imports (AuthModule, DatabaseModule)
- Injeção de dependências entre camadas

#### DatabaseModule
- Configuração do TypeORM com PostgreSQL
- Entity registration para `Payment`
- Connection pooling e retry logic
- Migrações automáticas em desenvolvimento

---

# 7. Diagrama de Classes - Auth Microservice

## 7.1. Visão Geral

O Auth Microservice é responsável por gerenciar usuários, autenticação, autorização e endereços. Implementado com FastAPI e SQLAlchemy, utiliza JWT para tokens de acesso e bcrypt para hash de senhas.

### Componentes Principais

- **API Router**: Endpoints REST para operações de autenticação
- **Services**: Lógica de negócio (AuthService, UserService, AddressService)
- **Security Module**: JWT, hash de senhas e validações
- **Models**: Entidades ORM (User, UserAddress)
- **Schemas**: Validação de entrada/saída com Pydantic

## 7.2. Diagrama de Classes

<br>
<div align="center">
    <sub>Figura 7.1 - Diagrama de Classes - Auth Microservice</sub>
    <br>
    <img src="assets/modelagem-auth/auth_class_diagram.png" width="100%" alt="Diagrama de Classes - Auth Microservice">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>


## 7.3. Descrição dos Componentes

### Modelos (ORM - SQLAlchemy)

#### User Model
Entidade principal representando usuários no sistema, contendo:
- **Atributos principais**: id, email, password_hash, first_name, last_name
- **Informações pessoais**: cpf, phone, birth_date  
- **Configurações**: is_active, is_admin
- **Métodos especiais**: verify_password() para validação de senha, full_name como propriedade calculada
- **Relacionamento**: Um usuário pode ter vários endereços (1:N com UserAddress)

#### UserAddress Model
Entidade representando endereços dos usuários:
- **Chave estrangeira**: user_id referenciando User
- **Dados de endereço**: street_address, city, state, zip_code, etc.
- **Configuração**: is_default para endereço padrão
- **Relacionamento**: Pertence a um usuário específico

### Schemas (Pydantic - Contratos da API)

#### UserCreate e UserResponse
- **UserCreate**: Schema de entrada para criação de usuários
- **UserResponse**: Schema de saída com dados seguros (sem password_hash)

#### AddressCreate e AddressResponse  
- **AddressCreate**: Schema de entrada para criação de endereços
- **AddressResponse**: Schema de saída com dados completos do endereço

### Serviços (Lógica de Negócio)

#### UserService
Gerencia operações relacionadas aos usuários:
- **create_user()**: Criação de novos usuários com validações
- **get_user_by_id()**: Busca usuário por identificador
- **Validações**: Unicidade de e-mail/CPF, regras de negócio

#### AuthService
Centraliza a lógica de autenticação:
- **authenticate_user()**: Validação de credenciais e geração de tokens JWT
- **reset_password()**: Processamento de redefinição de senhas
- **Integração**: Com módulos de segurança para tokens e hash

#### AddressService
Responsável pelo gerenciamento de endereços:
- **create_address()**: Criação de novos endereços
- **Gerenciamento**: Controle de endereço padrão por usuário

### Roteadores (Controladores da API)

#### LoginRouter
Interface REST para operações de autenticação:
- **Endpoints**: /registrar, /token, /usuarios, /enderecos
- **Delegação**: Repassa processamento para os Services apropriados
- **Validação**: Utiliza schemas Pydantic para entrada/saída

### Segurança

#### CryptContext
Módulo de criptografia para senhas:
- **hash()**: Geração de hash bcrypt para senhas
- **verify()**: Validação de senhas contra hash armazenado

#### SecurityModule  
Gerenciamento de tokens e autenticação:
- **create_access_token()**: Geração de tokens JWT
- **verify_token()**: Validação de tokens para endpoints protegidos

---

# 8. Diagramas de Sequência - Events Microservice

## 8.1. Visão Geral

O fluxo de criação de eventos é um processo sequencial crítico que coordena a validação, persistência e sincronização de dados entre diferentes serviços. O sistema contempla três cenários principais: criação bem-sucedida, detecção de duplicidade e falha na sincronização com tickets.

### Características do Fluxo

- **Abordagem Sequencial**: Criação de evento precede a criação dos tickets
- **Integração Síncrona**: Events Service e Tickets Service se comunicam de forma síncrona
- **Feedback Imediato**: Resultado completo da operação retornado ao usuário
- **Tratamento de Falhas**: Cenários de erro bem definidos e tratados

## 8.2. Fluxo 1: Criação Bem-Sucedida

### Endpoint

`POST /events`

### Descrição

Fluxo principal onde o evento e todos os tickets associados são criados com sucesso.

### Diagrama de Sequência

<br>
<div align="center">
    <sub>Figura 8.1 - Fluxo de Criação Bem-Sucedida - Events Microservice</sub>
    <br>
    <img src="./assets/modelagem-events/image.png" width="75%" alt="Fluxo de Criação Bem-Sucedida - Events Microservice">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

### Passos Principais

1. **Entrada e Validação**: Organizador submete formulário com dados do evento e configurações de tickets
2. **Verificação de Duplicidade**: Sistema verifica se existe evento com mesmo nome na mesma data
3. **Criação do Evento**: Sistema gera ID único e salva evento no banco de dados
4. **Sincronização com Tickets**: Chamada síncrona para o serviço de tickets com dados necessários
5. **Resposta de Sucesso**: Confirmação completa retornada ao usuário

### Regras de Negócio

- Validação client-side reduz chamadas desnecessárias
- Verificação de unicidade por nome e data
- Integridade referencial garantida via ID único
- Confirmação de quantidade de tickets criados

## 8.3. Fluxo 2: Evento Duplicado

### Endpoint

`POST /events`

### Descrição

Cenário onde o sistema detecta tentativa de criação de evento já existente.

### Diagrama de Sequência

<br>
<div align="center">
    <sub>Figura 8.2 - Fluxo de Evento Duplicado - Events Microservice</sub>
    <br>
    <img src="./assets/modelagem-events/image2.png" width="75%" alt="Fluxo de Evento Duplicado - Events Microservice">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

### Passos Principais

1. **Detecção Precoce**: Sistema identifica conflito na verificação de duplicidade
2. **Interrupção Imediata**: Processo é interrompido sem tentativas de persistência
3. **Resposta de Erro**: Erro estruturado retornado com contexto específico

### Cenários de Erro

- **400 Bad Request**: Evento duplicado detectado

### Características

- **Falha Rápida**: Economia de recursos computacionais
- **Baixa Latência**: Resposta de erro imediata
- **Contexto Claro**: Mensagem explicativa para o usuário

## 8.4. Fluxo 3: Falha na Criação de Tickets

### Endpoint

`POST /events`

### Descrição

Cenário mais complexo onde o evento é criado com sucesso, mas ocorre falha na criação dos tickets.

### Diagrama de Sequência

<br>
<div align="center">
    <sub>Figura 8.3 - Fluxo de Falha na Criação de Tickets - Events Microservice</sub>
    <br>
    <img src="./assets/modelagem-events/image3.png" width="75%" alt="Fluxo de Falha na Criação de Tickets - Events Microservice">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

### Passos Principais

1. **Sucesso Parcial**: Evento criado e persistido com sucesso
2. **Falha na Sincronização**: Serviço de tickets retorna erro
3. **Estado Inconsistente**: Evento existe mas sem tickets associados
4. **Tratamento de Erro**: Sistema retorna erro e sugere nova tentativa

### Cenários de Erro

- **500 Internal Server Error**: Falha na comunicação com serviço de tickets
- **Timeout**: Limite de tempo excedido na operação
- **Validation Error**: Dados de tickets inválidos

### Tratamento e Recuperação

- **Intervenção Manual**: Pode requerer limpeza de dados
- **Processos de Reconciliação**: Automatizados para consistência
- **Mensagem ao Usuário**: Orientação para nova tentativa

---

# 9. Diagramas de Sequência - Tickets Microservice

## 9.1. Visão Geral

O Tickets Microservice gerencia operações relacionadas a ingressos, incluindo criação, consulta, reserva e liberação. O sistema contempla tanto cenários de sucesso quanto cenários de falha, garantindo robustez nas operações críticas de negócio.

### Operações Principais

- **Criação de Tickets**: Criação em lote de ingressos para eventos  
- **Consulta de Inventário por Evento**: Listagem de ingressos disponíveis por tipo  
- **Reserva de Ingressos**: Transação com controle de concorrência e locks  
- **Liberação de Ingressos**: Disponibilização novamente de tickets reservados  
- **Consulta por Usuário**: Listagem de ingressos de um usuário específico  

---

## 9.2. Fluxos de Sucesso

### 9.2.1. Criação de Tickets

<br>
<div align="center">
    <sub>Figura 9.1 - Criação de Tickets - Cenário de Sucesso</sub>
    <br>
    <img src="assets/modelagem/diagramaseq_tickets1.png" width="100%" alt="Diagrama Criação de Tickets (Sucesso)">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

#### Endpoint

`POST /createTickets`

#### Descrição

Criação em lote de ingressos para um evento específico.

#### Passos Principais

1. **Validação de Token JWT**  
2. **Validação de Payload JSON**  
3. **Geração de IDs únicos**  
4. **Inserção em lote no banco**  
5. **Resposta 201 Created** com os tickets criados  

---

### 9.2.2. Consulta de Inventário por Evento

<br>
<div align="center">
    <sub>Figura 9.2 - Consulta de Inventário - Cenário de Sucesso</sub>
    <br>
    <img src="assets/modelagem/diagramaseq_tickets2.png" width="100%" alt="Diagrama Consulta Inventário (Sucesso)">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

#### Endpoint

`GET /tickets/inventory/{eventID}`

#### Descrição

Retorna a quantidade de ingressos disponíveis agrupados por tipo de ticket.

---

### 9.2.3. Reserva de Tickets

<br>
<div align="center">
    <sub>Figura 9.3 - Reserva de Tickets - Cenário de Sucesso</sub>
    <br>
    <img src="assets/modelagem/diagramaseq_tickets3.png" width="100%" alt="Diagrama Reserva Tickets (Sucesso)">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

#### Endpoint

`POST /reserveTicket`

#### Descrição

Processo de reserva de ingressos com controle de concorrência (uso de `SELECT ... FOR UPDATE`).

---

### 9.2.4. Liberação de Tickets

<br>
<div align="center">
    <sub>Figura 9.4 - Liberação de Tickets - Cenário de Sucesso</sub>
    <br>
    <img src="assets/modelagem/diagramaseq_tickets4.png" width="100%" alt="Diagrama Liberação Tickets (Sucesso)">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

#### Endpoint

`POST /tickets/{id}/release`

#### Descrição

Permite a liberação de ingressos reservados, tornando-os novamente disponíveis.

---

## 9.3. Fluxos de Falha

### 9.3.1. Criação de Tickets - Falhas

<br>
<div align="center">
    <sub>Figura 9.5 - Criação de Tickets - Cenários de Falha</sub>
    <br>
    <img src="assets/modelagem/diagramaseq_tickets5.png" width="100%" alt="Diagrama Criação Tickets (Falha)">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

#### Possíveis Erros

- **401 Unauthorized**: Token ausente ou inválido  
- **400 Bad Request**: JSON inválido ou campos obrigatórios ausentes  
- **500 Internal Server Error**: Falha de banco (conexão, constraints, timeout)  

---

### 9.3.2. Reserva de Tickets - Falhas

<br>
<div align="center">
    <sub>Figura 9.6 - Reserva de Tickets - Cenários de Falha</sub>
    <br>
    <img src="assets/modelagem/diagramaseq_tickets6.png" width="100%" alt="Diagrama Reserva Tickets (Falha)">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

#### Possíveis Erros

- **401 Unauthorized**: Token inválido ou algoritmo incorreto  
- **404 Not Found**: Nenhum ticket disponível  
- **Race Condition**: Dois usuários tentando reservar o mesmo ingresso simultaneamente  
- **500 Internal Server Error**: Erro de transação no banco  

---

### 9.3.3. Liberação de Tickets - Falhas

<br>
<div align="center">
    <sub>Figura 9.7 - Liberação de Tickets - Cenários de Falha</sub>
    <br>
    <img src="assets/modelagem/diagramaseq_tickets7.png" width="100%" alt="Diagrama Liberação Tickets (Falha)">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

#### Possíveis Erros

- **401 Unauthorized**: Token inválido ou expirado  
- **400 Bad Request**: Ticket ID inválido  
- **404 Not Found**: Ticket inexistente  
- **500 Internal Server Error**: Erro de banco durante liberação  

---

## 9.4. Resumo dos Fluxos

### Cenários de Sucesso
- Criação otimizada em lotes  
- Consulta pública de inventário  
- Reserva e liberação com controle transacional  
- Garantia de consistência via locks e transações  

### Cenários de Falha
- Tratamento de tokens inválidos ou ausentes  
- Validação de entradas no Controller  
- Rollback em casos de race condition  
- Logs detalhados para falhas de banco  


# 10. Diagramas de Sequência - Email Sender Microservice

## 10.1. Visão Geral

O Email Sender Microservice tem como função principal receber dados de vendas de ingressos efetuadas e disparar notificações por e-mail para os clientes de forma assíncrona e escalável. Implementado como uma função AWS Lambda em Python, utiliza a API externa do SendGrid para garantir a entrega dos e-mails transacionais.

### Características do Microsserviço

- **Processamento Assíncrono**: Acionado automaticamente por filas de mensagens
- **Escalabilidade**: Baseado em AWS Lambda para auto-scaling
- **Integração Externa**: Utiliza SendGrid para entrega confiável
- **Tratamento de Erros**: Sistema robusto de captura e logging

## 10.2. Fluxo Principal: Envio de E-mail

### Endpoint

**Event-Driven**: Acionado por mensagem SQS

### Descrição

Fluxo completo de processamento de notificação por e-mail após venda de ingresso.

### Diagrama de Sequência

<br>
<div align="center">
    <sub>Figura 10.1 - Fluxo de Envio de E-mail - Email Sender Microservice</sub>
    <br>
    <img src="assets\modelagem\e-mail sender.jpg" width="75%" alt="Microsserviço Email Sender - Diagrama de Sequência UML">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

### Passos Principais

1. **Evento de Venda**: Sistema de vendas publica evento na fila SQS
2. **Acionamento Lambda**: Fila aciona automaticamente a função Lambda
3. **Extração de Dados**: Lambda extrai informações da mensagem recebida
4. **Construção do E-mail**: Criação do objeto Mail com dados formatados
5. **Envio via SendGrid**: Requisição POST para API do SendGrid
6. **Confirmação de Entrega**: SendGrid processa e retorna status
7. **Logging**: Lambda registra resultado da operação
8. **Confirmação da Fila**: Mensagem é confirmada como processada

### Regras de Negócio

- **Dados Obrigatórios**: E-mail do cliente, dados do pedido, informações do evento
- **Formato HTML**: E-mail estruturado com template padronizado
- **Autenticação**: API Key do SendGrid para autenticação
- **Idempotência**: Tratamento de mensagens duplicadas

### Tratamento de Erros

- **Try-Catch**: Captura exceções durante comunicação com SendGrid
- **Logging Detalhado**: Registro de falhas para debugging
- **Retry Logic**: Reprocessamento automático em caso de falhas temporárias
- **Dead Letter Queue**: Mensagens com falha persistente são isoladas

### Monitoramento

- **Status HTTP**: Logging do retorno da API do SendGrid
- **Métricas Lambda**: CloudWatch para monitoramento de performance
- **Alertas**: Notificações em caso de taxa alta de falhas

---

# 11. Diagramas de Sequência - Payment Microservice

## 11.1. Visão Geral

O Payment Microservice é responsável por processar transações financeiras utilizando a API do Stripe. Implementado com NestJS, segue a arquitetura hexagonal (Clean Architecture) com separação clara entre camadas de domínio, aplicação e infraestrutura.

### Características do Microsserviço

- **Integração Stripe**: Processamento seguro de pagamentos
- **Arquitetura Hexagonal**: Separação clara entre domínio e infraestrutura
- **Webhooks**: Processamento assíncrono de eventos do Stripe
- **Mensageria**: Integração via SQS para notificar outros serviços

## 11.2. Fluxo 1: Criar Payment Intent

### Endpoint

`POST /subscription`

### Descrição

Cria um payment intent no Stripe para iniciar o processo de pagamento.

### Diagrama de Sequência

<br>
<div align="center">
    <sub>Figura 11.1 - Fluxo de Criação de Payment Intent - Payment Microservice</sub>
    <br>
    <img src="assets\modelagem-payment\image-1.png" width="75%" alt="Fluxo 1: Criar Payment Intent - Diagrama de Sequência UML">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

### Passos Principais

1. **Autenticação**: JwtAuthGuard valida o token JWT
2. **Execução do Use Case**: CreatePaymentIntentUseCase orquestra o processo
3. **Integração com Stripe**: StripePaymentGateway chama a API do Stripe
4. **Criação da entidade**: Payment entity é criada com dados do Stripe
5. **Resposta**: clientSecret é retornado para o frontend

### Headers Obrigatórios

- `Authorization: Bearer <jwt_token>`

### Regras de Negócio

- Amount deve ser em centavos (ex: R$ 10,00 = 1000)
- Currency padrão é 'brl' se não especificado
- Payment method types fixo como ['card']
- Usuário deve estar autenticado

### Cenários de Erro

- **401 Unauthorized**: Token JWT inválido ou expirado
- **400 Bad Request**: Dados de pagamento inválidos
- **500 Internal Server Error**: Falha na comunicação com Stripe

## 11.3. Fluxo 2: Webhook - Payment Succeeded

### Endpoint

`POST /webhook`

### Descrição

Processa webhook do Stripe quando um pagamento é concluído com sucesso.

### Diagrama de Sequência

<br>
<div align="center">
    <sub>Figura 11.2 - Fluxo de Webhook Payment Succeeded - Payment Microservice</sub>
    <br>
    <img src="assets\modelagem-payment\image-2.png" width="75%" alt="Fluxo 2: Webhook Payment Succeeded - Diagrama de Sequência UML">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

### Passos Principais

1. **Recebimento do webhook**: Stripe envia evento 'payment_intent.succeeded'
2. **Handler do webhook**: SubscriptionWebhookHandler processa o evento
3. **Execução do Use Case**: HandleSuccessfulPaymentUseCase trata o sucesso
4. **Envio para fila**: SqsGateway envia mensagem para fila 'ticketsProducer1'
5. **Confirmação**: Retorna 200 OK para o Stripe

### Webhook Event

- **Event type**: `payment_intent.succeeded`
- **Handler**: `@StripeWebhookHandler('payment_intent.succeeded')`

### Características

- **Processamento Assíncrono**: Via SQS para desacoplamento
- **Garantia de Entrega**: Mensagem persistida na fila
- **Integração Multiservice**: Notifica outros microsserviços
- **Tratamento de Erro**: Try/catch com logging detalhado

### Tratamento de Erros

- **Validação de Webhook**: Verificação de assinatura Stripe
- **Retry Logic**: Reprocessamento automático via SQS
- **Dead Letter Queue**: Mensagens com falha persistente isoladas

## 11.4. Fluxo 3: Fluxo Completo End-to-End

### Descrição

Fluxo completo desde a criação do payment intent até o processamento do webhook.

### Fases do Processo

#### Fase 1: Criar Payment Intent

- Cliente inicia pagamento no frontend
- Backend cria payment intent no Stripe
- Frontend recebe clientSecret

#### Fase 2: Cliente Realiza Pagamento

- Cliente preenche dados do cartão
- Frontend chama Stripe diretamente (confirmPayment)
- Stripe processa o pagamento

#### Fase 3: Webhook - Pagamento Processado

- Stripe envia webhook de sucesso
- Backend processa webhook
- Mensagem é enviada para fila SQS
- Outros microsserviços são notificados

### Integração com Outros Serviços

- **Tickets Service**: Criação de ingressos
- **Email Service**: Envio de confirmação
- **Notification Service**: Notificações push

### Monitoramento e Observabilidade

- **Logs Estruturados**: Para auditoria de transações
- **Métricas**: Taxa de sucesso, latência, volume
- **Alertas**: Falhas em pagamentos, webhooks perdidos

---

- Mensagem é enviada para fila SQS
- Outros microsserviços são notificados

#### Integração com outros serviços:

- **Tickets Service**: Criação de ingressos
- **Email Service**: Envio de confirmação
- **Notification Service**: Notificações push

---

# 12. Diagramas de Sequência - Auth Microservice

## 12.1. Visão Geral

O Auth Microservice é responsável por gerenciar usuários, autenticação, autorização e endereços. Implementado com FastAPI e SQLAlchemy, utiliza JWT para tokens de acesso e bcrypt para hash de senhas.

### Componentes Principais

- **API Router**: Endpoints REST para operações de autenticação
- **Services**: Lógica de negócio (AuthService, UserService, AddressService)
- **Security Module**: JWT, hash de senhas e validações
- **Models**: Entidades ORM (User, UserAddress)
- **Schemas**: Validação de entrada/saída com Pydantic

## 12.2. Fluxo 1: Registro de Usuário

### Endpoint

`POST /registrar`

### Descrição

Registra um novo usuário no sistema com validações de unicidade de email e CPF.

### Diagrama de Sequência

<br>
<div align="center">
    <sub>Figura 12.1 - Fluxo de Registro de Usuário - Auth Microservice</sub>
    <br>
    <img src="assets\modelagem-auth\image-1.png" width="75%" alt="Fluxo 1: Registro de Usuário - Diagrama de Sequência UML">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

### Passos Principais

1. **Validação de email**: Verifica se o email já existe no banco
2. **Validação de CPF**: Se fornecido, verifica unicidade
3. **Criação do usuário**: Hash da senha e persistência no banco
4. **Resposta**: ID do usuário criado

### Cenários de Erro

- **400 Bad Request**: Email já cadastrado
- **400 Bad Request**: CPF já cadastrado

### Regras de Negócio

- Email é obrigatório e único
- CPF é opcional mas único quando fornecido
- Senha é hasheada automaticamente no model
- Usuários são criados como ativos por padrão

## 12.3. Fluxo 2: Login/Autenticação

### Endpoint

`POST /token`

### Descrição

Autentica um usuário e retorna um token JWT de acesso.

### Diagrama de Sequência

<br>
<div align="center">
    <sub>Figura 12.2 - Fluxo de Login/Autenticação - Auth Microservice</sub>
    <br>
    <img src="assets\modelagem-auth\image-2.png" width="75%" alt="Fluxo 2: Login/Autenticação - Diagrama de Sequência UML">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

### Passos Principais

1. **Busca do usuário**: Localiza usuário pelo email
2. **Validação de credenciais**: Verifica senha e status ativo
3. **Geração de token**: Cria JWT com dados do usuário
4. **Resposta**: Token e metadados do usuário

### Cenários de Erro

- **401 Unauthorized**: Credenciais inválidas ou conta inativa

### Dados Retornados (Sucesso)

- `access_token`: JWT token
- `token_type`: "bearer"
- `user_id`: ID do usuário
- `is_admin`: Flag de administrador
- `full_name`: Nome completo
- `email`: Email do usuário

## 12.4. Fluxo 3: Redefinição de Senha

### 12.4.1. Solicitar Redefinição

#### Endpoint

`POST /solicitar-redefinicao-senha`

#### Descrição

Inicia o processo de redefinição de senha enviando um email com token.

#### Diagrama de Sequência

<br>
<div align="center">
    <sub>Figura 12.3 - Fluxo de Solicitação de Redefinição - Auth Microservice</sub>
    <br>
    <img src="assets\modelagem-auth\image-3.png" width="75%" alt="Fluxo 3a: Solicitar Redefinição de Senha - Diagrama de Sequência UML">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

#### Passos Principais

1. **Validação do usuário**: Verifica se o email existe
2. **Geração de token**: Cria token temporário para reset
3. **Envio de email**: Dispara email em background com instruções
4. **Resposta**: Confirmação de envio

#### Cenários de Erro

- **404 Not Found**: Usuário não encontrado

#### Características

- Email é enviado como background task (não bloqueia resposta)
- Token tem tempo de expiração configurável
- Processo seguro que não expõe informações sensíveis

### 12.4.2. Confirmar Redefinição

#### Endpoint

`POST /redefinir-senha`

#### Descrição

Finaliza a redefinição usando o token recebido por email.

#### Diagrama de Sequência

<br>
<div align="center">
    <sub>Figura 12.4 - Fluxo de Confirmação de Redefinição - Auth Microservice</sub>
    <br>
    <img src="assets\modelagem-auth\image-4.png" width="75%" alt="Fluxo 3b: Confirmar Redefinição de Senha - Diagrama de Sequência UML">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

#### Passos Principais

1. **Validação do token**: Verifica se token é válido e não expirou
2. **Localização do usuário**: Busca usuário pelo email do token
3. **Atualização da senha**: Hash da nova senha e persistência
4. **Resposta**: Confirmação de sucesso

#### Cenários de Erro

- **400 Bad Request**: Token inválido ou expirado
- **404 Not Found**: Usuário não encontrado

#### Segurança

- Token é usado apenas uma vez
- Nova senha é hasheada antes de salvar
- Processo invalidação automática após uso

## 12.5. Fluxo 4: Gerenciamento de Endereços

### 12.5.1. Criar Endereço

#### Endpoint

`POST /usuarios/{user_id}/enderecos`

#### Descrição

Adiciona um novo endereço para um usuário específico.

#### Diagrama de Sequência

<br>
<div align="center">
    <sub>Figura 12.5 - Fluxo de Criação de Endereço - Auth Microservice</sub>
    <br>
    <img src="assets\modelagem-auth\image-5.png" width="75%" alt="Fluxo 4a: Criar Endereço - Diagrama de Sequência UML">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

#### Passos Principais

1. **Validação do usuário**: Verifica se o usuário existe
2. **Gestão de endereço padrão**: Se necessário, remove flag padrão de outros
3. **Criação do endereço**: Persiste novo endereço no banco
4. **Resposta**: Dados do endereço criado

#### Cenários de Erro

- **404 Not Found**: Usuário não encontrado

#### Regras de Negócio

- Usuário pode ter múltiplos endereços
- Apenas um endereço pode ser marcado como padrão por usuário
- Campos obrigatórios: street_address, neighborhood, city, state, zip_code

### 12.5.2. Listar Endereços

#### Endpoint

`GET /usuarios/{user_id}/enderecos`

#### Descrição

Retorna todos os endereços de um usuário específico.

#### Diagrama de Sequência

<br>
<div align="center">
    <sub>Figura 12.6 - Fluxo de Listagem de Endereços - Auth Microservice</sub>
    <br>
    <img src="assets\modelagem-auth\image-6.png" width="75%" alt="Fluxo 4b: Listar Endereços - Diagrama de Sequência UML">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

#### Passos Principais

1. **Validação do usuário**: Verifica se o usuário existe
2. **Busca de endereços**: Recupera todos os endereços do usuário
3. **Resposta**: Lista de endereços

#### Cenários de Erro

- **404 Not Found**: Usuário não encontrado

#### Características

- Retorna lista vazia se usuário não tiver endereços
- Inclui flag indicando qual é o endereço padrão
- Ordenação pode ser implementada conforme necessidade

# 13. Diagramas de Sequência - Booking Microservice

## 13.1. Visão Geral

O **Booking Microservice** é responsável pelo gerenciamento de sessões de reserva, carrinho de ingressos e finalização de compra. Ele coordena operações entre o **Redis (BookingRepository)**, o **Tickets Service** e o **Payment Service**, garantindo consistência das reservas e controle de disponibilidade.

### Componentes Principais

- **BookingController**: Recebe as requisições HTTP dos usuários e direciona para o caso de uso.
- **BookingUsecase**: Contém a lógica de negócio do processo de reservas.
- **BookingRepository (Redis)**: Armazena as sessões temporárias de reserva.
- **Tickets Service**: Serviço responsável por reservar, liberar e gerenciar ingressos.
- **Payment Service**: Serviço responsável por processar o pagamento do checkout.

---

## 13.2. Diagramas de Sequência

<br>
<div align="center">
    <sub>Figura 13.1 - Fluxos de Sucesso - Booking Microservice</sub>
    <br>
    <img src="assets/modelagem/diagramaseq_book1.png" width="75%" alt="Fluxos de Sucesso - Diagrama de Sequência UML">
    <br><br>
    <sub>Figura 13.2 - Fluxos de Erro - Booking Microservice</sub>
    <br>
    <img src="assets/modelagem/diagramaseq_book2.png" width="75%" alt="Fluxos de Erro - Diagrama de Sequência UML">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

---

## 13.3. Fluxo 1: Criar Sessão

### Endpoint

`POST /session`

### Descrição

Cria uma nova sessão de reserva no sistema, vinculada a um usuário.  
Representado na **Figura 13.1**.

### Resposta (Sucesso)

- **202 Accepted**: `{ "message": "sessão criada com sucesso" }`

### Cenários de Erro (Figura 13.2)

- **400 Bad Request**: JSON inválido  
- **500 Internal Server Error**: Redis indisponível  

---

## 13.4. Fluxo 2: Adicionar ao Carrinho

### Endpoint

`POST /add-to-cart`

### Descrição

Adiciona um ingresso à sessão ativa do usuário.  
Representado na **Figura 13.1**.

### Resposta (Sucesso)

- **202 Accepted**: `{ "message": "ingresso adicionado" }`

### Cenários de Erro (Figura 13.2)

- **500 Internal Server Error**: Falha no Tickets Service ou erro no Redis  

---

## 13.5. Fluxo 3: Remover do Carrinho

### Endpoint

`POST /remove-from-cart`

### Descrição

Remove um ingresso previamente adicionado ao carrinho.  
Representado na **Figura 13.1**.

### Resposta (Sucesso)

- **202 Accepted**: `{ "message": "ingresso removido" }`

### Cenários de Erro (Figura 13.2)

- **500 Internal Server Error**: Falha ao liberar ingresso ou erro no Redis  

---

## 13.6. Fluxo 4: Checkout

### Endpoint

`POST /checkout/{sessionID}`

### Descrição

Finaliza a compra de todos os ingressos da sessão e processa o pagamento.  
Representado na **Figura 13.1**.

### Resposta (Sucesso)

- **200 OK**: `{ "payment_response": ... }`

### Cenários de Erro (Figura 13.2)

- **500 Internal Server Error**: Sessão não encontrada  
- **500 Internal Server Error**: Falha no Payment Service  

---


<!-- Ainda falta o diagrama de classe do booking, mas não foi possível concluir nessa sprint, nas demais será adiconado -->