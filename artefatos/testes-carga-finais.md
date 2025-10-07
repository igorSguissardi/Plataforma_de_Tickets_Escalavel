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
| 50k_1    | YYYY-MM-DD HH:MM |     50000 |      99% |    1% | 120ms | 900ms | 2.1s |       65% |            0 |

### Análise de desempenho (o que observar e documentar)

* Se p95 exceder 1.2 s: correlacionar com eventos de infra (CPU alta, throttles DB, scale events).
* Se erros 5xx aumentarem > 2%: analisar ALB targets, logs da aplicação e possíveis timeouts externos.
* Em caso de throttles DB: considerar aumentar capacidade (RCU/WCU), usar on-demand ou introduzir cache (DAX/Redis).
* Verificar idempotência: garantir que retries não gerem overbooking; confirmar contagem final de ingressos emitidos.

**Problemas comuns esperados e ações**

* *Autoscaling lento (baseado em CPU 5m)* → ajustar política para latência/queue-depth com janelas menores.
* *Saturação do DB* → aumentar capacidade ou desacoplar com fila/caching.
* *Backpressure ausente* → introduzir filas e circuit breakers.
* *Gerador sub-dimensionado* → aumentar instâncias geradoras ou usar k6 Cloud.

**Runbook (ações durante execução)**

* p95 > 1.5s por > 1 min: reduzir/pausar carga, checar ALB/ASG, considerar scale-up ou aumentar DB capacity.
* Error rate (5xx) > 3% por > 1 min: reduzir taxa, ativar fila/fallback, coletar logs e traces.
* Queue depth > threshold: aumentar consumers/processing workers; desacoplar writes.

## Ferramentas de Observabilidade

**Stack adotada**

* **Prometheus**: coleta métricas de `/metrics` (apps) e node_exporter. Scrape interval recomendado: 15s (ou 5s para janelas curtas).
* **Grafana**: dashboards para overview, infra, ALB, DB, filas e métricas de resiliência; dashboards provisionados via JSON/YAML.
* **node_exporter / exporters**: métricas de host; ALB/CloudWatch exporter para métricas do load balancer; DB exporters se aplicáveis.
* **k6 → Prometheus exporter**: exporta métricas de load test (latência, reqs, failures) para correlacionar com infra.
* **Logs**: ELK ou CloudWatch Logs para centralização e correlação com trace_id.
* **Tracing (opcional)**: Jaeger/Zipkin para rastreio end-to-end de requests críticos (compra → pagamento → persistência).

**Dashboards e queries úteis (exemplos PromQL)**

* **Throughput (req/s)**:

```promql
sum(rate(http_reqs_total[1m]))
```

* **Erro/s (5xx)**:

```promql
sum(rate(http_reqs_total{status=~"5.."}[1m]))
```

* **p95 latency** (se histogram buckets existirem):

```promql
histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[5m])) by (le))
```

**Painéis recomendados**

1. **Overview Teste**: req/s total, success%, error%, p95 latency, tickets emitidos cumulativos.
2. **Infra**: CPU%, memória, conexões DB, queue depth por instância.
3. **ALB**: RequestCount, HTTPCode_Target_5XX_Count, TargetResponseTime.
4. **DB**: consumed RCUs/WCUs, throttles, latency.
5. **App**: retries, circuit-breaker events, idempotency conflicts.

**Alertas sugeridos**

* p95 > 1.5s por 1 min → alerta de performance.
* Error rate (5xx) > 2% por 1 min → alerta crítico.
* DB throttles > 0 por 2 min → alerta de capacidade.
* Queue depth > threshold por 5 min → alerta de backlog.

**Provisionamento e configuração**

* `prometheus.yml` configurado com jobs para cada serviço (auth, events, tickets, booking, payment) e node_exporter.
* Grafana provisionado via arquivos de provisioning (datasources e dashboards) para import automático.
* k6 configurado para exportar métricas para Prometheus (ou salvar JSON para análise) e logs com trace_id para correlação.
