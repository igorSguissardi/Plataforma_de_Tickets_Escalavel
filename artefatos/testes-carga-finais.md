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
