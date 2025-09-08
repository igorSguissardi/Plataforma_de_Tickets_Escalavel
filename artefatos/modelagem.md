# Modelagem do Sistema — Casos de Uso do Comprador (PulseStage)

Este artefato modela o comportamento do sistema a partir da ótica do comprador, utilizando o estilo completo de casos de uso (Cockburn). O foco é ser conciso e objetivo.

## 1. Diagrama de Casos de Uso

![Diagrama de Casos de Uso — Comprador](./../assets/modelagem/comprador_uml.png)

## 2. Catálogo de Casos de Uso (descrições completas)

As descrições abaixo seguem a estrutura: Escopo; Nível; Atores; Interessados e interesses; Pré‑condições; Garantias de sucesso (Pós‑condições); Cenário de sucesso principal (Fluxo Básico); Extensões (fluxos alternativos e de exceção, referenciados ao passo); Requisitos especiais; Lista de variantes tecnológicas e de dados; Frequência de ocorrência; Problemas em aberto.

### 2.1 UC1 — Visualizar Eventos

**Escopo:** Sistema PulseStage  
**Nível:** Objetivo do usuário  
**Atores:** Comprador  
**Interessados e interesses:**  
- Comprador: descobrir eventos e decidir compra.  
- Empresa: maximizar conversão com vitrine clara e responsiva.

**Pré‑condições:** Nenhuma (acesso público).  
**Garantias de sucesso (pós‑condições):** Lista de eventos exibida; filtros aplicados persistem na navegação.

**Cenário de sucesso principal:**  
1. Comprador acessa a home.  
2. Sistema lista eventos com informações básicas.  
3. Comprador aplica busca/filtros.  
4. Sistema atualiza a lista.  
5. Comprador abre detalhes de um evento.  
6. Sistema exibe detalhes completos.

**Extensões (alternativos/exceções):**  
1a. Falha de rede: Sistema informa indisponibilidade e oferece tentar novamente.  
2a. Nenhum evento cadastrado: Sistema exibe mensagem e sugestões.  
3a. Filtros inválidos: Sistema normaliza/remover filtro e informa usuário.  
5a. Evento removido: Sistema retorna à lista com aviso “evento indisponível”.

**Requisitos especiais:** p95 de carregamento ≤ 2 s; paginação; acessível e responsivo (WCAG AA).  
**Lista de variantes:** Estratégias de ordenação (relevância/data/preço); cache de listagem.  
**Frequência de ocorrência:** Alta (navegação recorrente).  
**Problemas em aberto:** Similaridade/busca aproximada; política de cache.

---

### 2.2 UC2 — Entrar em Fila Virtual

**Escopo:** Sistema PulseStage  
**Nível:** Objetivo do usuário  
**Atores:** Comprador  
**Interessados e interesses:**  
- Comprador: organização justa do acesso, posição e tempo estimado claros.  
- Empresa: controlar picos sem queda e reduzir ansiedade do usuário.

**Pré‑condições:** Usuário autenticado.  
**Garantias de sucesso (pós‑condições):** Usuário enfileirado com posição/ETA visíveis; sessão vinculada ao lugar na fila.

**Cenário de sucesso principal:**  
1. Comprador seleciona evento de alta demanda.  
2. Sistema verifica estado da fila.  
3. Sistema adiciona o comprador e define posição.  
4. Sistema exibe posição e tempo estimado.  
5. Sistema notifica quando for a vez de comprar.

**Extensões:**  
2a. Sem fila ativa: Sistema direciona ao fluxo de compra direto (UC3).  
3a. Usuário já na fila: Sistema apenas exibe posição atual.  
3b. Fila cheia: Sistema oferece lista de espera e notifica quando abrir vaga.  
4a. Perda de sessão: Sistema reata posição por token seguro; se impossível, informa e reencaminha ao início.  
5a. Notificação falha: Sistema mantém polling a cada 10 s.

**Requisitos especiais:** Suportar 50.000 usuários; atualização ≤ 10 s; antifraude/bot.  
**Lista de variantes:** Prioridade (premium/ordem de chegada); cálculo de ETA por throughput histórico.  
**Frequência de ocorrência:** Média (lançamentos).  
**Problemas em aberto:** Critérios de prioridade; transparência anti‑bot.

---

### 2.3 UC3 — Comprar Ingressos

**Escopo:** Sistema PulseStage  
**Nível:** Objetivo do usuário  
**Atores:** Comprador  
**Interessados e interesses:**  
- Comprador: rapidez, segurança e confirmação imediata.  
- Empresa: maximizar conversão, evitar overselling e fraudes.  
- Organizador: visibilidade de vendas em tempo real.

**Pré‑condições:** Autenticado; quando aplicável, liberado pela fila (UC2).  
**Garantias de sucesso (pós‑condições):** Ingressos reservados/emitidos de acordo com estoque; recibo/ingresso enviado ao usuário; nenhuma venda acima da capacidade.

**Cenário de sucesso principal:**  
1. Comprador escolhe evento e tipo/quantidade.  
2. Sistema verifica disponibilidade e bloqueia reserva temporária.  
3. Itens são adicionados ao carrinho.  
4. Comprador revisa itens e insere cupom.  
5. Sistema calcula total (taxas/impostos).  
6. Comprador escolhe método de pagamento.  
7. Sistema processa pagamento no gateway.  
8. Sistema confirma transação e efetiva a emissão.  
9. Sistema envia ingressos digitais (e‑mail) e exibe confirmação.

**Extensões:**  
2a. Indisponível/estoque insuficiente: Sistema informa e sugere alternativas.  
2b. Conflito de concorrência (último ingresso): Sistema confirma apenas uma transação; outra retorna falha consistente (RNF10).  
4a. Cupom inválido/expirado: Sistema rejeita cupom e mantém total.  
6a. Método indisponível: Sistema oferece alternativas.  
7a. Timeout/erro gateway: Sistema reverte reserva ou reprocessa idempotente; informa status pendente.  
7b. Pagamento rejeitado: Sistema mantém carrinho e permite tentar novamente.  
8a. Falha de confirmação após débito: Sistema registra como “pendente” e reconcilia via webhook; usuário informado.  
9a. Falha no envio de e‑mail: Sistema enfileira para reenvio e disponibiliza download em “Meus Ingressos”.

**Requisitos especiais:** p95 ≤ 1 min no pagamento; reserva 30 min; idempotência; controle transacional contra overselling; logs de auditoria.  
**Lista de variantes:** Pix/cartão/boleto; cupons por regra; parcelamento.  
**Frequência de ocorrência:** Média.  
**Problemas em aberto:** Compra em grupo; sincronização multi‑dispositivo em tempo real.

---

### 2.4 UC4 — Gerenciar Carrinho

**Escopo:** Sistema PulseStage  
**Nível:** Sub‑função  
**Atores:** Comprador  
**Interessados e interesses:**  
- Comprador: controle dos itens e do total.  
- Empresa: reduzir abandono e fraudes.

**Pré‑condições:** Autenticado.  
**Garantias de sucesso:** Carrinho persistido e consistente.

**Cenário de sucesso principal:**  
1. Comprador abre o carrinho.  
2. Sistema exibe itens/quantidades/valores.  
3. Comprador altera quantidades ou remove itens.  
4. Sistema atualiza total em tempo real.  
5. Comprador salva carrinho para posterior.

**Extensões:**  
3a. Excede limite por usuário: Sistema bloqueia e informa regra.  
4a. Disponibilidade mudou: Sistema sincroniza estoque e ajusta itens.  
5a. Carrinho expira (30 min de reserva): Sistema remove reservas e notifica.  
5b. Edição concorrente em outro dispositivo: Sistema pergunta qual estado manter.

**Requisitos especiais:** Persistência 30 min; sincronização; versionamento otimista.  
**Lista de variantes:** Estratégia de storage (cookie/localStorage/servidor).  
**Frequência:** Alta (no fluxo de compra).  
**Problemas em aberto:** Carrinho compartilhado.

---

### 2.5 UC5 — Visualizar Meus Ingressos

**Escopo:** Sistema PulseStage  
**Nível:** Objetivo do usuário  
**Atores:** Comprador  
**Interessados e interesses:**  
- Comprador: acesso rápido aos ingressos e histórico.  
- Empresa: transparência e redução de chamados.

**Pré‑condições:** Autenticado.  
**Garantias de sucesso:** Lista exibida; arquivo disponível para download.

**Cenário de sucesso principal:**  
1. Comprador acessa “Meus Ingressos”.  
2. Sistema lista ingressos.  
3. Comprador filtra por evento/data/status.  
4. Sistema aplica filtros.  
5. Comprador baixa o ingresso digital.

**Extensões:**  
2a. Nenhum ingresso: Sistema exibe estado vazio e sugere eventos.  
5a. Falha de download: Sistema oferece reenvio por e‑mail/novo link.  

**Requisitos especiais:** Ordenação cronológica; QR Code válido; opção offline.  
**Lista de variantes:** Formatos de arquivo (PDF/PKPass).  
**Frequência:** Média.  
**Problemas em aberto:** Transferência de titularidade.

---

### 2.6 UC6 — Autenticar‑se

**Escopo:** Sistema PulseStage  
**Nível:** Sub‑função  
**Atores:** Comprador  
**Interessados e interesses:**  
- Comprador: acesso seguro e rápido.  
- Empresa: proteção de dados e contas.

**Pré‑condições:** Conta existente.  
**Garantias de sucesso:** Sessão autenticada; token JWT emitido.

**Cenário de sucesso principal:**  
1. Comprador abre a página de login.  
2. Informa e‑mail e senha.  
3. Sistema valida credenciais.  
4. Sistema verifica status da conta.  
5. Sistema emite JWT e redireciona.

**Extensões:**  
3a. Credenciais inválidas: Sistema informa erro e oferece recuperação (UC7).  
4a. Conta bloqueada: Solicitar verificação adicional.  

**Frequência:** Alta (diária).  
**Problemas em aberto:** Detecção de login suspeito.

---

### 2.7 UC7 — Recuperar Senha

**Escopo:** Sistema PulseStage  
**Nível:** Sub‑função  
**Atores:** Comprador  
**Interessados e interesses:**  
- Comprador: retomada rápida do acesso.  
- Empresa: redução de suporte.

**Pré‑condições:** Conta registrada.  
**Garantias de sucesso:** Link enviado e redefinição concluída.

**Cenário de sucesso principal:**  
1. Comprador solicita recuperação.  
2. Informa e‑mail.  
3. Sistema valida existência e gera token.  
4. Sistema envia e‑mail com link.  
5. Comprador acessa link.  
6. Sistema valida token.  
7. Comprador define nova senha.  
8. Sistema confirma e encerra sessão anteriores.

**Extensões:**  
3a. E‑mail não cadastrado: Sistema informa e sugere cadastro.  
4a. E‑mail não entregue: Sistema permite reenviar.  
6a. Token expirado/inválido: Sistema oferece gerar novo token.  
7a. Senha fraca/igual à anterior: Sistema solicita nova senha forte.

**Requisitos especiais:** Token expira em 1 h; trilhas de auditoria; proteção contra brute‑force.  
**Frequência:** Baixa.  
**Problemas em aberto:** Políticas de complexidade por contexto.

---

### 2.8 UC8 — Atualizar Perfil

**Escopo:** Sistema PulseStage  
**Nível:** Objetivo do usuário  
**Atores:** Comprador  
**Interessados e interesses:**  
- Comprador: manter dados corretos e preferências.  
- Empresa: dados de contato confiáveis.

**Pré‑condições:** Autenticado.  
**Garantias de sucesso:** Perfil atualizado e auditado.

**Cenário de sucesso principal:**  
1. Comprador acessa “Meu Perfil”.  
2. Sistema exibe dados atuais.  
3. Comprador edita campos.  
4. Sistema valida dados.  
5. Sistema salva alterações.  
6. Sistema confirma atualização.

**Extensões:**  
4a. Validação falha: Sistema sinaliza campos e não salva.  
5a. Alteração de e‑mail: Sistema envia verificação e aplica após confirmação.  
5b. Alteração de senha: Solicitar senha atual e regras de força.  
5c. Conflito de versão (edição concorrente): Sistema solicita recarregar dados.

**Requisitos especiais:** Histórico de alterações sensíveis; verificação adicional; proteção de PII.  
**Lista de variantes:** Foto de perfil; preferências de notificação; sincronização social.  
**Frequência:** Baixa.  
**Problemas em aberto:** Processo de verificação de identidade avançado.

---

## 3. Observações finais

Os casos de uso priorizam a experiência em picos (fila, reserva e compra) e os RNFs críticos do projeto (desempenho, disponibilidade, integridade e antifraude). O UC3 permanece como fluxo central de negócio.

---

# Modelagem do Sistema — Casos de Uso do **Organizador** (PulseStage)

Este artefato modela o comportamento do sistema sob a ótica do **organizador** de eventos (estilo completo de Cockburn). Inclui **PlantUML** funcional e descrições completas para copiar/colar no VS Code.

---

## 1. Diagrama de Casos de Uso (Organizador)

![Diagrama de Casos de Uso — Organizador](./../assets/modelagem/organizador_uml.png)

---

## 2. Catálogo de Casos de Uso (descrições completas)

As seções seguem **Cockburn**: *Escopo; Nível; Atores; Interessados e interesses; Pré‑condições; Pós‑condições; Fluxo Básico; Fluxos alternativos/exceções; Requisitos especiais; Lista de variantes; Frequência; Problemas em aberto*.

### 2.0 **UC-00 — Autenticar-se**

**Escopo**: Sistema PulseStage  
**Nível**: Sub-função   
**Atores**: Organizador     
**Interessados e interesses**:  

* **Organizador**: acessar o painel com segurança e rapidez.
* **Empresa**: proteger dados e permissões.

**Pré-condições:** Conta de organizador existente.
**Pós-condições:** Sessão autenticada; token JWT emitido com perfil/roles.

**Fluxo básico:**

* Organizador abre a página de login.

* Informa **e-mail** e **senha**.

* Sistema valida **credenciais**.

* (Opcional) Sistema solicita **2FA**.

* Sistema emite **JWT** e redireciona ao painel.

**Extensões:**  
3a. Credenciais inválidas: informar erro e oferecer recuperação de acesso.  
4a. 2FA falhou/expirou: permitir reenviar código; registrar tentativa.  
3b. Conta bloqueada/inativa: solicitar verificação adicional.   

**Requisitos especiais:** rate-limit para login, captcha adaptativo, suporte a 2FA, logs de auditoria, RBAC/ABAC.   
**Lista de variantes:** SSO (Google/Microsoft), magic link/passwordless, recuperação por e-mail/SMS.    
**Frequência:** Alta.   
**Problemas em aberto:** política de senha e exigência de 2FA por papel.    

### 2.1 **UC‑O1 — Criar/Editar Evento**

**Escopo:** Sistema PulseStage  
**Nível:** Objetivo do usuário  
**Atores:** Organizador     
**Interessados e interesses:**  

* **Organizador:** cadastrar eventos com rapidez, sem inconsistências.
* **Empresa:** catálogo íntegro; eventos bem descritos aumentam conversão.

**Pré‑condições:** Organizador autenticado (UC‑O0).
**Pós‑condições:** Evento salvo em rascunho ou atualizado com nova versão.

**Fluxo básico:**

1. Organizador acessa “Meus eventos” e escolhe **Criar** ou **Editar**.
2. Sistema exibe formulário (título, local, datas, imagem, descrição, políticas).
3. Organizador preenche/edita campos obrigatórios.
4. Sistema valida dados e salva **rascunho**.
5. Sistema sugere **Configurar Tipos/Lotes** (UC‑O2).

**Alternativos/exceções:**  
3a. Campo obrigatório ausente/arquivo inválido → sistema destaca campos e impede salvar.    
4a. Conflito de edição concorrente → sistema solicita recarregar e mesclar. 
4b. Erro de gravação → sistema mantém rascunho local e oferece tentar novamente.    

**Requisitos especiais:** versionamento; autosave; validação de imagem (dimensão/tamanho).  
**Variantes:** importação por template; clonagem de evento. 
**Frequência:** Alta (pré‑lançamento).  
**Problemas em aberto:** regras por tipo de evento (multi‑dia etc.).    

---

### 2.2 **UC‑O2 — Configurar Tipos/Lotes de Ingresso**

**Escopo:** PulseStage  
**Nível:** Sub‑função   
**Atores:** Organizador     
**Interessados e interesses:**  

* **Organizador:** controle de estoque, preços, limites e janelas.
* **Empresa:** evitar overselling e incoerências de preço.

**Pré‑condições:** Evento em rascunho/existente; autenticado.
**Pós‑condições:** Tipos/lotes criados/atualizados, regras persistidas.

**Fluxo básico:**

1. Organizador abre **Tipos/Lotes** do evento.
2. Sistema lista tipos existentes e opção **Adicionar lote**.
3. Organizador define **nome**, **estoque**, **preço**, **período**, **limites por CPF**, **meia/inteira**.
4. Sistema valida coerência (ex.: períodos não sobrepostos).
5. Sistema salva e atualiza resumo do evento.

**Alternativos/exceções:**  
3a. Estoque total < reservas existentes → bloquear e orientar ajuste.   
3b. Períodos sobrepostos → sugerir correção automática. 
4a. Quota inválida → informar regra (ex.: máx. 4 ingressos/CPF).    
5a. Há vendas em andamento → criar **novo lote** em vez de alterar o antigo.    

**Requisitos especiais:** integridade transacional; idempotência ao salvar. 
**Variantes:** cupons/parcelamento; taxas repassadas ou absorvidas. 
**Frequência:** Média.  
**Problemas em aberto:** comprovação de meia/PCD.   

---

### 2.3 **UC‑O3 — Publicar/Despublicar Evento**

**Escopo:** PulseStage  
**Nível:** Objetivo do usuário  
**Atores:** Organizador     
**Interessados e interesses:**  

* **Organizador:** abrir/fechar vendas no momento certo.
* **Empresa:** evitar páginas “mortas” e preservar reputação.

**Pré‑condições:** Evento válido; ao publicar, possuir ao menos um lote ativo (UC‑O2).
**Pós‑condições:** Estado alterado para **Publicado** (ou **Não listado/Despublicado**).

**Fluxo básico:**

1. Organizador solicita **Publicar**.
2. Sistema executa pré‑check (campos obrigatórios, lotes ativos, datas).
3. Sistema grava **Publicado** e torna o evento visível na vitrine.
4. (Opcional) Recomenda **Configurar Fila Virtual** (UC‑O4).

**Alternativos/exceções:**  
2a. Pré‑check falhou → listar pendências e impedir publicação.  
3a. Janela futura → agendar publicação automática.  
3b. **Despublicar** → ocultar o evento e pausar vendas. 

**Requisitos especiais:** auditoria; publicação agendada; rollback.     
**Variantes:** “Não listado” (link direto).     
**Frequência:** Média.      
**Problemas em aberto:** sync com marketplaces externos.    

---

### 2.4 **UC‑O4 — Configurar Fila Virtual**

**Escopo:** PulseStage  
**Nível:** Sub‑função   
**Atores:** Organizador     
**Interessados e interesses:**  

* **Organizador:** controlar picos e garantir justiça.
* **Empresa:** proteger disponibilidade e UX sob alta carga.

**Pré‑condições:** Evento publicado ou em pré‑lançamento; autenticado.
**Pós‑condições:** Regras de fila aplicadas ao evento.

**Fluxo básico:**

1. Abrir **Fila Virtual** do evento.
2. Definir capacidade simultânea, janela de abertura e priorização.
3. Configurar mensagens de espera e ETA.
4. Salvar e ativar política.

**Alternativos/exceções:**  
2a. Parâmetros inválidos → normalizar limites mínimos/máximos.  
4a. Ativação muito próxima da abertura → alertar risco e pedir confirmação. 

**Requisitos especiais:** atualização ≤ 10s; antifraude/bot.    
**Variantes:** “wave releases”; fila por lote.  
**Frequência:** Média (lançamentos).    
**Problemas em aberto:** critérios de prioridade auditáveis.    

---

### 2.5 **UC‑O5 — Acompanhar Vendas (Dashboard)**

**Escopo:** PulseStage  
**Nível:** Objetivo do usuário  
**Atores:** Organizador     
**Interessados e interesses:**  

* **Organizador:** visão em tempo real de vendas, receita, conversão e estoque.
* **Empresa:** transparência e redução de chamados.

**Pré‑condições:** Evento existente; autenticado.
**Pós‑condições:** Nenhuma — consulta realizada.

**Fluxo básico:**

1. Abrir **Dashboard** do evento.
2. Exibir KPIs (vendidos/estoque, receita, aprovação, funil).
3. Filtrar por lote, data, canal.
4. Atualizar visualizações.
5. (Opcional) Ir para **Exportar** (UC‑O6), **Reembolsos** (UC‑O7) ou **Comunicados** (UC‑O9).

**Alternativos/exceções:**  
2a. Latência de dados → indicar último refresh e oferecer “Atualizar”.  
3a. Filtro inválido → resetar e informar.   

**Requisitos especiais:** p95 < 2s; paginação; agregações consistentes.     
**Variantes:** tempo real via WebSocket; snapshots por hora.    
**Frequência:** Alta.   
**Problemas em aberto:** granularidade por origem/UTM.  

---

### 2.6 **UC‑O6 — Exportar Relatórios**

**Escopo:** PulseStage  
**Nível:** Sub‑função   
**Atores:** Organizador     
**Interessados e interesses:**  

* **Organizador:** conciliação financeira e prestação de contas.
* **Financeiro:** formatos compatíveis com ERP/BI.

**Pré‑condições:** Acesso ao dashboard (UC‑O5).
**Pós‑condições:** Arquivo gerado e disponível.

**Fluxo básico:**

1. Selecionar tipo de exportação (vendas, financeiro, check‑in).
2. Definir período/filtros/formato (CSV, XLSX, PDF).
3. Processar e disponibilizar arquivo.
4. Baixar ou enviar por e‑mail.

**Alternativos/exceções:**  
3a. Volume alto → processamento assíncrono e notificação quando pronto.     
3b. Falha de geração → registrar erro e permitir reprocesso.    

**Requisitos especiais:** anonimização de PII (LGPD); timezone.     
**Variantes:** entrega em S3/Drive; webhooks.   
**Frequência:** Média semanal/mensal.   
**Problemas em aberto:** modelos contábeis por país.    

---

### 2.7 **UC‑O7 — Gerenciar Reembolsos/Trocas**

**Escopo:** PulseStage  
**Nível:** Objetivo do usuário  
**Atores:** Organizador     
**Interessados e interesses:**  

* **Comprador:** solução ágil.
* **Organizador/Empresa:** reduzir chargebacks e manter confiança.

**Pré‑condições:** Venda existente; políticas definidas; autenticado.
**Pós‑condições:** Solicitação registrada; estado atualizado; integração com **Gateway de Pagamentos** quando aplicável.

**Fluxo básico:**

1. Abrir **Reembolsos/Trocas**.
2. Buscar venda por pedido/CPF/e‑mail.
3. Ver elegibilidade conforme política.
4. Selecionar **Reembolsar** (total/parcial) ou **Gerar troca**.
5. Registrar solicitação e acionar **Gateway**.
6. Atualizar status e registrar auditoria.

**Alternativos/exceções:**      
3a. Ineligível (fora de prazo) → informar política e bloquear.      
5a. Gateway fora do ar → deixar **pendente** e agendar retentativas com idempotência.       
6a. Divergência contábil → marcar para revisão manual.      

**Requisitos especiais:** trilhas de auditoria; idempotência; reconciliação.        
**Variantes:** voucher em vez de estorno; retenção de taxa.     
**Frequência:** Baixa, porém sensível.      
**Problemas em aberto:** automação por SLA.     

---

### 2.8 **UC‑O8 — Gerenciar Equipe e Permissões**

**Escopo:** PulseStage      
**Nível:** Sub‑função       
**Atores:** Organizador     
**Interessados e interesses:**      

* **Organizador:** delegar gestão com segurança.
* **Empresa:** governança e rastreabilidade.

**Pré‑condições:** Autenticado; ser “owner” do evento.
**Pós‑condições:** Usuários convidados/roles atualizados.

**Fluxo básico:**

1. Acessar **Equipe** do evento.
2. Convidar por e‑mail e definir **papel** (owner, editor, financeiro, check‑in).
3. Sistema envia convite e registra pendente.
4. Convidado aceita; sistema ativa permissão.

**Alternativos/exceções:**      
3a. E‑mail rejeitado → reenviar/alterar.        
4a. Convite expirado → regenerar link.      
4b. Conflito de papéis → política de “mínimo privilégio”.       

**Requisitos especiais:** RBAC/ABAC; auditoria.     
**Variantes:** equipes por organização vs por evento.       
**Frequência:** Média no início.        
**Problemas em aberto:** herança de permissões.     

---

### 2.9 **UC‑O9 — Enviar Comunicados aos Compradores**

**Escopo:** PulseStage      
**Nível:** Objetivo do usuário      
**Atores:** Organizador     
**Interessados e interesses:**      

* **Compradores:** informações úteis (alterações, logística).
* **Organizador/Empresa:** reduzir no‑shows e suporte.

**Pré‑condições:** Evento com vendas; autenticado.
**Pós‑condições:** Comunicação registrada e enviada via **Serviço de Notificações**.

**Fluxo básico:**

1. Abrir **Comunicados**.
2. Segmentar público (todos, lote X, data Y, status Z).
3. Redigir mensagem (assunto, corpo, anexos/links).
4. Validar e mostrar estimativa de alcance.
5. Confirmar envio.
6. Despachar para o serviço de notificações e exibir relatório de entregas.

**Alternativos/exceções:**      
4a. Conteúdo inválido (URL proibida/HTML malformado) → bloquear e orientar.     
6a. Falha parcial de entrega → retentativas e relatório de bounce.      

**Requisitos especiais:** opt‑out; limites anti‑spam; logs.     
**Variantes:** e‑mail, SMS, push; envio imediato vs agendado.       
**Frequência:** Média.      
**Problemas em aberto:** templates aprovados e A/B.     

---

## 3. Observações finais

* UC‑O1→O4 cobrem preparação e abertura; UC‑O5→O7 operação e pós‑venda; UC‑O8/UC‑O9 governança e comunicação.
* Fluxos contemplam **pré‑condições**, **exceções** e **RNFs** (idempotência, auditoria, desempenho, antifraude).


<sup>Fonte: Material produzido pelos autores (2025)</sup>