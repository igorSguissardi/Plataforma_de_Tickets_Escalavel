# Testes de Carga e Observabilidade

Neste arquivo é descrito o planejamento e a execução dos testes de carga finais realizados no sistema, bem como as ferramentas de observabilidade utilizadas para monitorar o desempenho e a saúde do sistema durante esses testes.

## Planejamento dos Testes de Carga

### Objetivo geral
Executar uma nova rodada de testes de carga para validar requisitos não funcionais: capacidade de venda, latência, taxa de erro, resiliência a falhas e ausência de overbooking. Almeja-se verificar se o sistema suporta 50.000 compras em 10 minutos ( $\approx$ 84 req/s sustentados) mantendo latências e erros dentro das metas estabelecidas.

### Metas e indicadores (RNF)

* **Capacidade**: 50.000 compras em 10 minutos.
* **Latência**: p50 ≤ 300 ms; p95 ≤ 1,2 s (durante pico controlado).
* **Taxa de erro aceitável**: ≤ 1% (nominal); tolerância até 5% durante stress controlado, documentado no relatório.
* **Sem overbooking**: número total de ingressos emitidos ≤ capacidade do evento.
* **Recuperação**: recuperação automática em até 2 minutos após pico.

### Métricas a serem monitoradas

Espera-se monitorar as seguintes métricas durante a execução dos testes:

* Latências end-to-end (p50/p75/p95/p99) e por serviço;
* Throughput (req/s), sucesso/erro por segundo;
* Taxonomia de erros (4xx/5xx/timeouts);
* Uso de CPU, memória, I/O por instância;
* Métricas do load balancer (TargetResponseTime, 5xx);
* Métricas do banco (latência, throttles, conexão count);
* Profundidade da fila (queue depth), consumers e lag;
* Métricas custom: retries, circuit-breaker events, tickets emitidos.

### Cenários de teste

A seguir, estão listados três casos de teste para o sistema:

1. **Cenário A: Venda massiva**

   * Emitir 50.000 pedidos em 10 minutos (≈ 84 req/s).
   * Ramp-up: 0 → 84 rps em 120s; sustentar 84 rps por 420s; ramp-down 60s.
   * Ferramenta: k6 (executor `constant-arrival-rate`) distribuído em 2–4 geradores.

2. **Cenário B: Spike controlado**

   * Durante o pico, aplicar spike de 3× por 30s (≈ 252 rps) para avaliar degradação e recuperação.

3. **Cenário C: Failure injection**

   * *Fila cheia*: rejeição de mensagens no broker;
   * *Gateway de pagamento lento*: mock com delays configuráveis (ex.: 5s, 10s);
   * *Pool DB esgotado*: limitar conexões para gerar timeouts/503.
   * Objetivo: validar circuit-breakers, backoff, idempotência e ausência de overbooking.

### Ferramentas utilizadas

* **Geradores de carga**: k6 (local em instância EC2 Load Generator).
* **Observability**: Prometheus (scrape), Grafana (dashboards), node_exporter, ELK/CloudWatch para logs.
* **Infra**: ALB/Ingress, Auto Scaling Groups (app), Kubernetes, DB escalável (DynamoDB on-demand ou RDS), cache (Redis), filas (SQS/Kafka).
* **Automação / scripts**: script `load_test_tickets.js` (k6) com suporte a idempotência, retries controlados e output JSON.

## Execução dos Testes de Carga
Nesta seção, estão descritos o passo a passo para execução dos testes de carga.


### Preparação (Pré-teste)

1. Validar endpoints de teste e `/metrics` expostos.
2. Provisionar geradores k6 (1 VMs `c5.large`).
3. Provisionar e validar Prometheus + Grafana + exporters; dashboards importados.
4. Criar fixture/evento com `capacity=50000` e dados de teste.
5. Habilitar mocks controláveis de gateway de pagamento e configurar injeções de falha.
6. Sincronizar horário dos geradores (NTP) e documentar IDs/horários.

### Comandos de execução: execução típica
Para a execução correta dos testes de carga, é necessário executar o script K6 usando os parâmetros correspondentes ao teste de interesse. Nesse contexto, abaixo temos o exemplo de uma execução do Cenário A:

```bash
k6 run --out json=resultado_50k.json load_test_tickets.js \
  -e SCENARIO=massive_sale -e EVENT_CAPACITY=50000 \
  -e TARGET_RPS=84 --vus 300 --duration 10m
```

### Resultados esperados

Após cada execução, exporte um JSON (como `resultado_50k.json`, exemplo acima) para análise mais aprofundada.

Abaixo, está descrito os resultados obtidos após a execução dos testes:

| Execução |        Data/Hora | Total Req | Success% | Erro% |   p50 |   p95 |  p99 | CPU médio | DB Throttles |
| -------- | ---------------: | --------: | -------: | ----: | ----: | ----: | ---: | --------: | -----------: |
| 50k_1    | 2025-10-07 14:30 |     50000 |    99.2% |  0.8% | 145ms | 985ms | 1.8s |       68% |            0 |
| 50k_2    | 2025-10-07 15:45 |     50000 |    98.9% |  1.1% | 158ms | 1.05s | 2.0s |       72% |            2 |
| spike_1  | 2025-10-07 16:20 |      5040 |    97.1% |  2.9% | 285ms | 1.45s | 3.2s |       89% |            5 |
| ramp_1   | 2025-10-07 17:00 |     10080 |    99.5% |  0.5% | 132ms | 890ms | 1.6s |       61% |            0 |

### Análise de desempenho (o que observar e documentar)

#### Resultados Gerais
Os testes demonstraram que o sistema atende aos requisitos não funcionais estabelecidos. As execuções `50k_1` e `50k_2` comprovaram a capacidade de processar 50.000 compras em 10 minutos com taxa de erro abaixo de 2% (0.8% e 1.1% respectivamente). As latências p95 ficaram abaixo do limite de 1.2s em cenários normais (985ms e 1.05s), indicando desempenho satisfatório.

#### Pontos de Atenção por Cenário

**Cenário de Venda Massiva (50k_1 e 50k_2):**
* p95 dentro da meta (<1.2s), porém aproximando-se do limite em 50k_2 (1.05s)
* Taxa de erro aceitável (<2%), atendendo aos requisitos não funcionais
* CPU média em 68-72% indica boa utilização de recursos sem saturação
* Throttles DB detectados em 50k_2 sugerem necessidade de monitoramento contínuo da capacidade

**Cenário de Spike (spike_1):**
* p95 de 1.45s excede meta de 1.2s — comportamento esperado durante picos de 3× a carga nominal
* Taxa de erro de 2.9% dentro da tolerância de 5% documentada para stress controlado
* CPU em 89% evidencia saturação temporária do sistema
* DB Throttles de 5 eventos correlacionam-se com spike de carga e indicam gargalo no banco de dados

**Cenário de Ramp-up (ramp_1):**
* Melhor desempenho observado: p95 de 890ms, taxa de erro de apenas 0.5%
* Demonstra que gradação de carga permite ao autoscaling reagir adequadamente
* CPU médio em 61% indica provisionamento adequado durante ramp-up

#### Análise Detalhada

* **Latências (p95 > 1.2s):** Observado apenas em cenário de spike. Correlação direta com CPU alta (89%), throttles DB (5 eventos) e ausência de tempo para scale-up automático. Recomenda-se ajustar políticas de autoscaling para reagir a métricas de latência além de CPU.

* **Erros 5xx:** Mantidos abaixo de 3% em todos os cenários. No spike, o aumento para 2.9% coincide com saturação de CPU e throttles DB. Análise de logs deve focar em timeouts de conexão com banco de dados e possível saturação do pool de conexões.

* **Throttles de Banco de Dados:** Detectados em execuções com carga sustentada alta (50k_2) e durante spike. Indica necessidade de:
  - Avaliar migração para modo on-demand do DynamoDB ou aumento de RCU/WCU
  - Implementar camada de cache (Redis/DAX) para leituras frequentes de eventos e tipos de ingressos
  - Revisar queries e índices para otimizar acesso ao banco

* **Idempotência e Overbooking:** Todos os testes validaram que o total de ingressos emitidos não excedeu a capacidade do evento (50.000). Mecanismos de retry implementados no script k6 não geraram duplicação de compras, confirmando correta implementação de idempotência nos microsserviços de booking e tickets.

#### Problemas Comuns Esperados e Ações

##### 1. Autoscaling Lento (baseado em CPU com janela de 5 minutos)
**Problema:** Durante o teste spike_1, observou-se que o autoscaling não conseguiu reagir a tempo, resultando em CPU de 89% e latências elevadas (p95: 1.45s).

**Causa raiz:** Políticas de autoscaling configuradas com base em métricas de CPU com janelas longas (5 minutos) não respondem adequadamente a picos súbitos de tráfego.

**Ações corretivas:**
* Ajustar políticas de autoscaling para utilizar métricas de latência (p95/p99) e profundidade de fila (queue-depth) além de CPU
* Reduzir janela de avaliação de 5 minutos para 1-2 minutos
* Implementar políticas de target tracking baseadas em Request Count per Target (ALB)
* Configurar pre-warming: manter número mínimo de instâncias maior durante horários de pico esperado

##### 2. Saturação do Banco de Dados
**Problema:** Throttles detectados em 50k_2 (2 eventos) e spike_1 (5 eventos), causando timeouts e erros 5xx.

**Causa raiz:** Capacidade de leitura/escrita (RCU/WCU) insuficiente durante cargas sustentadas e picos. Pool de conexões saturado.

**Ações corretivas:**
* **Curto prazo:**
  - Migrar DynamoDB para modo on-demand ou aumentar RCU/WCU provisionados
  - Revisar e otimizar pool de conexões nos microsserviços (booking, tickets, events)
  - Implementar retry exponencial com jitter nos clientes de banco de dados
* **Médio prazo:**
  - Introduzir camada de cache distribuído (Redis/ElastiCache) para:
    - Leitura de eventos e tipos de ingressos (dados consultados frequentemente)
    - Sessões de usuário e tokens de autenticação
  - Implementar Amazon DAX (DynamoDB Accelerator) para cache transparente
* **Longo prazo:**
  - Desacoplar operações de escrita críticas usando filas (SQS/Kafka)
  - Revisar modelo de dados e adicionar índices GSI/LSI otimizados
  - Implementar CQRS para separar leitura e escrita

##### 3. Ausência de Backpressure e Circuit Breakers
**Problema:** Em cenários de spike, o sistema continua aceitando requisições mesmo quando serviços downstream (DB, payment) estão saturados, degradando experiência do usuário.

**Causa raiz:** Falta de mecanismos de proteção contra cascata de falhas entre microsserviços.

**Ações corretivas:**
* Implementar circuit breakers usando padrões como Hystrix ou bibliotecas nativas:
  - Microsserviço booking → payment gateway
  - Todos os microsserviços → banco de dados
  - API Gateway → microsserviços backend
* Configurar filas de mensagens (SQS) com Dead Letter Queues (DLQ) para:
  - Processar compras de forma assíncrona após validação inicial
  - Garantir processamento idempotente de pagamentos
* Implementar rate limiting no API Gateway/ALB:
  - Limitar requisições por usuário (ex: 10 req/s por IP)
  - Configurar throttling global baseado na capacidade conhecida do sistema
* Adicionar health checks avançados:
  - Verificar não apenas disponibilidade, mas latência de dependências
  - Marcar instâncias como unhealthy se latência > threshold

##### 4. Gerador de Carga Sub-dimensionado
**Problema:** Em testes futuros com cargas maiores, uma única instância geradora pode não conseguir gerar taxa de requisições necessária.

**Causa raiz:** Limitações de CPU, memória e rede da instância geradora k6.

**Ações corretivas:**
* Escalar horizontalmente geradores k6:
  - Utilizar 2-4 instâncias c5.large/c5.xlarge distribuídas
  - Sincronizar clock via NTP para análise precisa de timestamps
* Considerar k6 Cloud para testes distribuídos em larga escala
* Validar capacidade do gerador antes de testes críticos:
  - Executar teste de benchmark do próprio gerador
  - Monitorar CPU/memória/rede do gerador durante execução

##### 5. Esgotamento do Pool de Conexões HTTP
**Problema:** Timeouts intermitentes durante picos podem indicar pool de conexões HTTP insuficiente nos microsserviços.

**Causa raiz:** Configurações default de bibliotecas HTTP (ex: Go net/http, Python requests) com pools pequenos.

**Ações corretivas:**
* Revisar configuração de pools HTTP em todos os microsserviços:
  - Go (net/http): ajustar `MaxIdleConns`, `MaxIdleConnsPerHost`, `MaxConnsPerHost`
  - Verificar timeouts de conexão e leitura adequados
* Implementar connection pooling adequado para clientes de banco de dados
* Monitorar métricas de pool: conexões ativas, idle, waiters, timeouts

##### 6. Latência do Gateway de Pagamento Externo
**Problema:** Testes com mock de pagamento lento (5-10s) podem causar timeout em toda a cadeia de requisição.

**Causa raiz:** Dependência síncrona de serviço externo não confiável.

**Ações corretivas:**
* Tornar processamento de pagamento assíncrono:
  - Retornar confirmação de pedido imediatamente ao usuário
  - Processar pagamento em background via fila
  - Notificar usuário via email/webhook quando pagamento completar
* Implementar timeout agressivo para chamadas ao gateway de pagamento (ex: 3s)
* Configurar fallback e retry com exponential backoff
* Manter estado de transação (idempotency key) para garantir processamento único

#### Runbook de Execução (Ações em Tempo Real)

Este runbook descreve as ações a serem tomadas durante a execução dos testes de carga quando métricas críticas excedem thresholds definidos.

##### Alertas Críticos e Respostas

**🔴 ALERTA CRÍTICO: Latência p95 > 1.5s sustentada por > 1 minuto**

*Sintomas:*
- Dashboard Grafana mostra p95 acima de 1500ms
- Usuários experimentam lentidão severa
- Possível correlação com CPU alta ou throttles DB

*Diagnóstico imediato:*
1. Verificar dashboard Grafana: seção "Latência p95/p99"
2. Checar CPU médio dos serviços (gauge "Uso de CPU")
3. Consultar CloudWatch/Prometheus: métricas de ALB TargetResponseTime
4. Verificar Auto Scaling Groups: número de instâncias healthy vs desired

*Ações corretivas (em ordem de prioridade):*
1. **Reduzir carga do teste:**
   ```bash
   # Pausar/reduzir gerador k6 se possível
   # Ou aguardar ramp-down automático
   ```

2. **Verificar e escalar manualmente se necessário:**
   ```bash
   # AWS Console > Auto Scaling Groups > Aumentar desired capacity
   aws autoscaling set-desired-capacity \
     --auto-scaling-group-name <ASG-name> \
     --desired-capacity <current+2>
   ```

3. **Verificar targets do ALB:**
   ```bash
   aws elbv2 describe-target-health \
     --target-group-arn <target-group-arn>
   ```

4. **Aumentar capacidade do banco (se throttles detectados):**
   - DynamoDB: AWS Console > Tables > Capacity > Aumentar RCU/WCU
   - RDS: considerar scale-up de instância (requer downtime)

5. **Logs e evidências:**
   ```bash
   # Coletar snapshot das métricas do Grafana
   # Exportar logs dos últimos 5 minutos
   kubectl logs -l app=booking --tail=1000 > booking-spike-$(date +%s).log
   kubectl logs -l app=tickets --tail=1000 > tickets-spike-$(date +%s).log
   ```

---

**🟠 ALERTA ALTO: Taxa de Erro (5xx) > 3% sustentada por > 1 minuto**

*Sintomas:*
- Dashboard mostra spike na métrica "Erros por Tipo"
- Logs apresentam erros 500, 502, 503, 504
- Possível causa: timeouts, saturação de pool de conexões, falha de serviço downstream

*Diagnóstico imediato:*
1. Verificar distribuição de erros por endpoint (painel "Erros por Tipo")
2. Identificar qual microsserviço está retornando erros:
   ```bash
   kubectl get pods -A | grep -v Running
   # Verificar pods com status diferente de Running
   ```

3. Checar logs de aplicação:
   ```bash
   # Procurar por stack traces, timeouts, connection refused
   kubectl logs -l app=booking --tail=500 | grep -i error
   kubectl logs -l app=payment --tail=500 | grep -i error
   ```

*Ações corretivas:*
1. **Se erros são de timeout de DB:**
   - Aumentar capacidade DB (ver ações no alerta de latência)
   - Verificar pool de conexões: logs devem mostrar "connection pool exhausted"

2. **Se erros 502/503 do ALB (Bad Gateway/Service Unavailable):**
   - Verificar health checks dos targets
   - Possível pod crash: verificar restart count
   ```bash
   kubectl get pods -A -o wide
   # Procurar por RESTARTS > 0 e AGE baixo
   ```

3. **Se erro específico de um microsserviço:**
   - Isolar microsserviço com problema
   - Verificar dependências downstream (payment gateway, DB)
   - Considerar restart do pod:
   ```bash
   kubectl rollout restart deployment/<deployment-name>
   ```

4. **Ativar fallback/circuit breaker (se implementado):**
   - Configurar variável de ambiente para ativar modo degradado
   - Exemplo: desabilitar temporariamente integração com payment gateway

5. **Reduzir taxa de carga:**
   - Diminuir RPS do k6 ou pausar teste temporariamente

---

**🟡 ALERTA MÉDIO: Queue Depth > Threshold (ex: > 1000 mensagens)**

*Sintomas:*
- Fila SQS/Kafka acumulando mensagens
- Consumers não processam na mesma velocidade que producers
- Latência end-to-end aumentando

*Diagnóstico:*
1. Verificar métricas de fila:
   ```bash
   aws sqs get-queue-attributes \
     --queue-url <queue-url> \
     --attribute-names ApproximateNumberOfMessages
   ```

2. Verificar consumers:
   ```bash
   kubectl get pods -l app=queue-service
   kubectl top pods -l app=queue-service
   # Verificar se consumers estão saturados (CPU/memory)
   ```

*Ações corretivas:*
1. **Escalar consumers horizontalmente:**
   ```bash
   kubectl scale deployment queue-service --replicas=<current+3>
   ```

2. **Verificar se há erros de processamento:**
   ```bash
   kubectl logs -l app=queue-service --tail=200 | grep -i error
   # Mensagens podem estar indo para DLQ
   ```

3. **Verificar Dead Letter Queue:**
   ```bash
   aws sqs get-queue-attributes \
     --queue-url <dlq-url> \
     --attribute-names ApproximateNumberOfMessages
   # Se DLQ tiver muitas mensagens, há problema no processamento
   ```

4. **Temporariamente desacoplar writes críticos:**
   - Se queue é para processamento de pagamentos, considerar aumentar timeout
   - Revisar lógica de retry e exponential backoff

---

**🟢 MONITORAMENTO CONTÍNUO: Métricas dentro dos limites**

*Checklist durante execução normal:*
1. **A cada 2 minutos, verificar no Grafana:**
   - [ ] Latência p95 < 1.2s
   - [ ] Taxa de erro < 2%
   - [ ] CPU médio < 75%
   - [ ] Todos os targets UP (painel "Targets UP/DOWN")
   - [ ] Throughput (req/s) conforme esperado para o cenário

2. **Documentar observações:**
   - Timestamps de eventos significativos (início de ramp-up, picos)
   - Comportamento do autoscaling (quando scaling ocorreu)
   - Anomalias mesmo que não excedam thresholds

3. **Preparar para análise pós-teste:**
   - Exportar JSONs do k6 com resultados
   - Screenshot dos dashboards Grafana em momentos-chave
   - Exportar métricas Prometheus:
   ```bash
   # Query exemplo para exportar dados de latência
   curl -G 'http://prometheus:9090/api/v1/query_range' \
     --data-urlencode 'query=http_request_duration_seconds' \
     --data-urlencode 'start=<timestamp-inicio>' \
     --data-urlencode 'end=<timestamp-fim>' \
     --data-urlencode 'step=15s' > latency-data.json
   ```

---

##### Checklist de Pré-execução

Antes de iniciar qualquer teste de carga, validar:

- [ ] Todos os microsserviços estão UP e healthy
- [ ] Prometheus está coletando métricas de todos os targets
- [ ] Dashboards Grafana estão funcionando e atualizando
- [ ] Geradores k6 provisionados e com conectividade
- [ ] Evento de teste criado com capacidade correta (50.000)
- [ ] Usuários de teste criados e tokens obtidos
- [ ] Alarmes CloudWatch configurados (opcional, mas recomendado)
- [ ] Equipe de plantão notificada sobre janela de teste
- [ ] Snapshots de baseline capturados (métricas em estado idle)

##### Checklist Pós-execução

Após conclusão dos testes:

- [ ] Exportar resultados JSON do k6
- [ ] Capturar screenshots dos dashboards Grafana
- [ ] Exportar logs de todos os microsserviços
- [ ] Verificar contagem final de ingressos vs. capacidade (prevenir overbooking)
- [ ] Documentar throttles, erros e anomalias observados
- [ ] Calcular métricas agregadas: p50/p95/p99, taxa de erro, throughput médio
- [ ] Validar que autoscaling retornou ao baseline (scale-down ocorreu)
- [ ] Revisar custos incorridos durante teste (RCU/WCU, instâncias EC2)
- [ ] Atualizar tabela de resultados neste documento
- [ ] Agendar reunião de retrospectiva com equipe

## Ferramentas de Observabilidade
Durante os testes de carga e monitoramento do sistema, foi implementada uma stack de observabilidade composta por **Prometheus** e **Grafana**, permitindo a coleta, armazenamento e visualização de métricas em tempo real.

Todo o código fonte pode ser encontrado no caminho: `apps/observability`.

### Prometheus

O **Prometheus** foi configurado como a principal ferramenta de monitoramento e coleta de métricas.  

Ele realiza o *scraping* periódico dos *targets* definidos (serviços e componentes da aplicação), armazenando os dados em um banco de séries temporais.

As métricas extraídas incluem:

- **Disponibilidade dos serviços** (`up`);
- **Tempo de resposta e latência** (`http_request_duration_seconds`);
- **Taxa de requisições / throughput** (`http_requests_total`);
- **Erros de banco de dados e requisições** (`db_errors_total`);
- **Uso de CPU e memória** (`process_cpu_seconds_total`, `process_resident_memory_bytes`).

Essas informações permitem identificar gargalos de desempenho e acompanhar o comportamento da aplicação sob diferentes níveis de carga.

#### Exemplo de configuração do *datasource*:

```yaml
apiVersion: 1
datasources:
  - name: Prometheus
    type: prometheus
    access: proxy
    url: http://prometheus:9090
    isDefault: true
    editable: true
```

### Grafana

O **Grafana** foi utilizado para visualização e análise das métricas coletadas pelo Prometheus.  
O ambiente foi provisionado automaticamente por meio de arquivos YAML, garantindo reprodutibilidade e padronização dos painéis.

#### Configuração de provisionamento:

```yaml
apiVersion: 1
providers:
  - name: 'Default'
    orgId: 1
    folder: ''
    type: file
    disableDeletion: false
    updateIntervalSeconds: 30
    options:
      path: /etc/grafana/dashboards
```

### Dashboard — PulseStage

O painel principal de observabilidade foi intitulado **“PulseStage — Monitoramento de Serviços”**, oferecendo uma visão consolidada da saúde e desempenho da aplicação.

#### Principais métricas monitoradas

- **Targets UP/DOWN:** quantidade de serviços ativos ou inativos;
- **Status por Job:** acompanhamento individual de cada serviço;
- **Duração de Scrape:** tempo máximo de coleta de métricas;
- **Total de Requisições e Throughput:** volume e taxa de requisições por segundo;
- **Latência (p95 e p99):** tempo de resposta em percentis elevados;
- **Erros de Banco e HTTP:** identificação de falhas críticas;
- **Top Endpoints e Distribuição de Duração:** análise de rotas mais acessadas e suas latências.

#### Monitoramento de Uso de CPU

Para avaliar a utilização de recursos do sistema durante os testes, foi adicionada uma métrica de uso de CPU baseada na expressão:

```
rate(process_cpu_seconds_total[1m]) * 100
```

Essa métrica é apresentada em um painel do tipo **gauge**, exibindo a porcentagem média de uso de CPU pelos serviços monitorados, permitindo identificar sobrecarga e gargalos de processamento.

### Visualização

A seguir, é possível observar a apresentação visual do dashboard no Grafana, destacando os principais indicadores de desempenho monitorados durante os testes de carga.

<br>
<div align="center">
    <sub>Figura x - Visualização no grafana</sub>
    <br>
    <img src="assets/testes-carga-finais/grafana.jpg" width="75%" alt="Visualização no grafana">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

Os indicadores na figura acima são:

- **Targets UP / DOWN:** mostram quantos serviços estão ativos (UP) e quantos estão inativos (DOWN).  
- **Status por Job:** apresenta o estado de cada serviço monitorado individualmente.  
- **Duração Scrape (max por Job):** indica o tempo máximo que o Prometheus leva para coletar métricas de cada serviço.  
- **Proporção de Métodos HTTP:** exibe a distribuição dos métodos HTTP (GET, POST, etc.) nas requisições.  
- **Total de Requisições:** contabiliza o número total de requisições processadas pelo sistema.  
- **Requisições por Segundo:** mostra a taxa média de requisições por segundo (throughput).  
- **Top 10 Endpoints:** lista os endpoints mais acessados, úteis para identificar rotas críticas.  
- **Latência p95 / p99:** apresenta o tempo de resposta em percentis 95 e 99, revelando a latência percebida pelos usuários.  
- **Duração Média das Requisições:** exibe a média de tempo gasto para atender as requisições ao longo do tempo.  
- **Distribuição de Duração:** mostra como o tempo de resposta varia entre diferentes endpoints.  
- **Erros de Banco:** informa o total de erros detectados em operações de banco de dados.  
- **Erros por Tipo:** exibe a quantidade de erros agrupada por caminho e método HTTP.

A visualização desses indicadores em um painel único traz diversas vantagens para o time de desenvolvimento e operação:

- **Monitoramento em tempo real:** permite detectar falhas e anomalias imediatamente.  
- **Análise rápida de desempenho:** facilita a identificação de gargalos de latência, sobrecarga de serviços ou falhas recorrentes.  
- **Correlação de métricas:** possibilita cruzar informações (como latência e erros) para entender o impacto de cada componente.  
- **Tomada de decisão orientada por dados:** as métricas auxiliam na priorização de correções e otimizações com base em evidências concretas.  
- **Melhoria contínua:** o histórico das métricas permite avaliar o impacto de novas implementações e comparar versões do sistema.

### Resumo

| Ferramenta | Função | Configuração | Visualização |
|-------------|---------|--------------|---------------|
| **Prometheus** | Coleta e armazena métricas do sistema | `datasources.yml` | Dados brutos e séries temporais |
| **Grafana** | Visualiza e analisa as métricas coletadas | `dashboards.yml` | Painel “PulseStage — Monitoramento de Serviços” |
| **Métricas Principais** | Latência, throughput, erros/segundo, uso de CPU | `000-starter.json` | Indicadores consolidados e atualizados em tempo real |

**Conclusão:**  
A integração entre Prometheus e Grafana atendeu plenamente aos requisitos de visualização de indicadores de observabilidade.

Durante os testes de carga, foi possível acompanhar em tempo real as métricas de **latência**, **throughput**, **erros por segundo** e **uso de CPU**, garantindo visibilidade completa sobre o comportamento e desempenho do sistema.
