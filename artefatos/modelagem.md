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

**Requisitos especiais:** Suportar 100.000 usuários; atualização ≤ 10 s; antifraude/bot.  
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

**Requisitos especiais:** p95 ≤ 30 s no pagamento; reserva 10 min; idempotência; controle transacional contra overselling; logs de auditoria.  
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
5a. Carrinho expira (10 min de reserva): Sistema remove reservas e notifica.  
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
5b. Modo offline: Sistema exibe versão armazenada em cache (quando disponível).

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
3b. Rate limiting: Após 5 tentativas/min, solicitar CAPTCHA e aguardar.  
4a. Conta bloqueada: Solicitar verificação adicional.  
5a. Necessário 2FA (variante): Solicitar código e concluir login.

**Requisitos especiais:** p95 ≤ 3 s; hashing seguro; revogação/refresh.  
**Lista de variantes:** Social login; 2FA; “lembrar‑me”.  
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
**Lista de variantes:** Recuperação via SMS; perguntas de segurança.  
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

<sup>Fonte: Material produzido pelos autores (2025)</sup>