# Testes de Carga Iniciais 

## 1. Objetivos

Os testes aqui descritos tiveram como objetivo validar a capacidade da plataforma em suportar a venda de **10.000 ingressos em 2 minutos** (carga intensa). Nesse contexto, foram avaliados aspectos de desempenho (latência, throughput) e resiliência (comportamento sob falhas) da aplicação a fim de fornecer um relatório de resultados com identificação de gargalos e recomendações. Por fim, aqui também está descrito o desenvolvimento do dashboard que integra Grafana e Prometheus para observabilidade das máquinas

## 2. Escopo

Os testes foram executados em ambiente de desenvolvimento
* ALB: `meu-projeto-dev-alb-1594288689.us-east-1.elb.amazonaws.com` (ponto de entrada).
* Gerador de carga: EC2 **t3.medium** (k6).
* Banco de dados pretendido: DynamoDB (ainda em preparação).
* Foco: fluxo de compra logado (JWT) e endpoints HTTP relevantes.

## 3. Requisitos Não-Funcionais (RNF)

Os testes aqui desempenhados buscam averiguar quanto a aplicação atende aos [Requisitos Não-Funcionais](../artefatos/requisitos.md) previamente estabelecidos. Em especial, os testes de carga dialogam com aqueles requisitos ligados à performance da aplicação, sendo eles:

* **RNF01 — Disponibilidade ≥ 99%**: monitoramento de uptime por 30 dias; aceitação: indisponibilidade mensal $\leq$ 7h12min.
* **RNF02 — Suportar 50.000 usuários simultâneos**: teste de escalabilidade (nossos testes iniciais focam 10k ingressos em 2 min; recomenda-se testes posteriores com VUs maiores).
* **RNF03 — Latência p95 ≤ 300 ms**: medição durante carga nominal e pico.
* **RNF04 — Fluxo de compra ≤ 30 min** (usabilidade) — fora do escopo direto do load test automático.

Visto que a validação do RNF01 depende de uso contínuo e prolongado da aplicação, ele foi deixado de lado nesta rodada de testes em detrimento da priorização dos demais.

## 4. Pré-requisitos técnicos

Para o correto funcionamento dos testes aqui descritos, são necessários alguns pré requisitos de sistema. Siga o passo a passo abaixo para configurar o ambiente do _Load Generator_ e ser capaz de executar os testes corretamente:

### 4.1. Instância EC2

Gere uma instância EC2, pelo menos uma `t3.medium` para realizar os testes. Recomenda-se o uso de uma instância pelo menos `medium` para que a capacidade da instância não seja um impeditivo para a geração dos testes (o teste não conseguir ser realizado corretamente devido a limite de quantas requisições podem ser geradas pela EC2). Ademais, utilize como sistema operacional "ubuntu" e deve-se configurar a instância EC2 no mesma sub-rede e grupo de segurança do backend que será testado para evitar problemas relacionados à conexão. Certifique-se de que o grupo de segurança adotado permita o tráfego via `HTTP` e que a conexão entre as instâncias é possível.

### 4.2. Instalação de Pacotes

Conecte-se à EC2 criada anteriormente e execute o seguinte comando no terminal:

```bash
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update
sudo apt-get install k6
```

# Plano de Teste de Carga — Plataforma de Venda de Ingressos

## 5. Plano de Teste

Esta seção descreve como foram realizados os testes.

### 5.1 Visão geral da metodologia

A metodologia segue práticas recomentadas de engenharia de performance e testes de resiliência ao:

1. **Definir objetivos mensuráveis**: métricas alvo (latência p95, taxa de erro, throughput) e critérios de sucesso antes do teste.
2. **Preparar ambiente de teste isolado**: usar ambiente de desenvolvimento com dados de teste e garantir que infraestrutura _observability_ esteja disponível (CloudWatch / Prometheus ou coleta manual via).
3. **Gerar dados e estado inicial**: criar evento com capacidade de 10k ingressos e populá-lo com ticket types; criar pool de usuários/test tokens JWT para simular clientes logados.
4. **Executar teste em etapas controladas**: começar com ensaios preliminares (smoke), seguir para carga planejada (cenário A/B/E) e, por fim, injeção de falhas (cenário D).
5. **Coletar métricas e logs**: em tempo real e salvar resultados (`resultado_k6.json`, e export Prometheus/Grafana).
6. **Analisar e comparar com critérios**: calcular p50/p95/p99, taxa de erro, throughput e correlacionar com métricas infra (CPU/DB throttles/ALB 5xx).
7. **Reportar e recomendar**: identificar gargalos, recomendar mudanças e plano de reteste.

### 5.2 Tipos de testes incluídos

* **Smoke test**: validações rápidas que endpoints respondem (curl / k6 leve).
* **Load test (cenário A)**: execução da carga planejada (10k em 120s) para medir estabilidade sob pico esperado.
* **Ramp-up test (cenário B)**: observar efeito do crescimento de carga gradual sobre latência e escalonamento.
* **Spike test (cenário E)**: picos abruptos (2× pico por curta duração) para medir degradação e recuperação.
* **Failure injection (cenário D)**: simular fila cheia, timeouts, pool exhausted e outages parciais.
* **Soak test (opcional)**: carga moderada por período prolongado para detectar vazamentos e degradação lenta.

### 5.3 Desenho experimental por cenário

Para cada cenário definimos:

* **Variáveis controladas:** taxa (req/s), duração, número de usuários virtuais, tamanho do pool de tokens JWT.
* **Variáveis de medição:** latências (p50/p95/p99), sucesso (2xx), falhas (4xx/5xx), throughput real, métricas infra (CPU, network, DynamoDB throttles, ALB target latency).
* **Repetições:** executar cada cenário pelo menos 2 vezes (seed+1) para consistência.

### 5.4 Preparação de dados e ambiente (pré-teste)

Antes de executar o teste, deve-se seguir os passos abaixo:

1. Garantir que a EC2 t3.medium está configurada e com k6 instalado.
2. Validar reachability do ALB e endpoints (via curl).
3. Criar evento com `capacity=10000` e criar ticket types (via `POST /events` e `POST /createTickets`) — ou usar script `setup()` do k6 para automatizar.
4. Criar pool de usuários de teste e tokens JWT (suficiente para evitar rate-limit por token).
5. Verificar métricas base (linha de base) antes de iniciar (EC2 CPU, ALB latency, DynamoDB métricas).

### 5.5 Procedimento de execução (passo-a-passo)

1. **Smoke**: executar `curl` e pequeno k6 (10s, 5 rps) para confirmar endpoints.
2. **Preparação**: rodar `setup()` do script `load_test_tickets.js` ou executar os cURL para criar evento/tickets e registros de usuários.
3. **Teste principal (cenário A)**:
     ```bash
     NUM_USERS=500 EVENT_CAPACITY=10000 SCENARIO=massive_sale \
     BASE_URL="http://meu-projeto-dev-alb-1594288689.us-east-1.elb.amazonaws.com" \
     k6 run --out json=resultado_massive.json load_test_tickets.js
     ```
4. **Teste Ramp-up (cenário B)**:
     ```bash
     NUM_USERS=500 EVENT_CAPACITY=10000 SCENARIO=ramp_up \
     BASE_URL="http://meu-projeto-dev-alb-1594288689.us-east-1.elb.amazonaws.com" \
     k6 run --out json=ramp.json load_test_tickets.js
     ```
5. **Spike (cenário C)**: 
     ```bash
     NUM_USERS=500 EVENT_CAPACITY=10000 SCENARIO=spike \
     BASE_URL="http://meu-projeto-dev-alb-1594288689.us-east-1.elb.amazonaws.com" \
     k6 run --out json=spike.json load_test_tickets.js
     ```
. **Coleta final:** garantir salvamento dos arquivos `resultado_*.json`, e export das capturas do Grafana.

### 5.6 Instrumentação e coleta de métricas

* **k6:** salvar saída como JSON (`--out json=arquivo.json`). Métricas do k6: `http_reqs`, `http_req_duration` (histogram), `http_req_failed`, checks.
* **CloudWatch (simples):** EC2 CPUUtilization, NetworkIn/Out; ALB `TargetResponseTime`, `RequestCount`, `HTTPCode_Target_5XX_Count`; DynamoDB `Consumed*` e `ThrottledRequests`.
* **Prometheus/Grafana (avançado):** usar k6 → Prometheus exporter ou Pushgateway para métricas em tempo real; criar painéis p95 latency, throughput (rate(http\_reqs\_total\[1m])), erros/s e CPU.
* **Logs e traces:** coletar application logs e, se existir, traces distribuídos (jaeger/zipkin).

### 5.7 Análise de resultados

1. **Validação de integridade:** certificar que cada execução terminou sem problemas de coleta (arquivos JSON completos).
2. **Cálculo das métricas chave:** p50/p95/p99 do `http_req_duration`; sucesso (%) = 100 \* (2xx / total); req/s real = `http_reqs` / duration.
3. **Correlacionar com infra:** mapear picos de latência/erros para timestamps nos gráficos CloudWatch (CPU, 5xx, throttles).
4. **Detectar gargalos:** priorizar componentes que atingem limites (CPU=100%, DynamoDB ThrottledRequests >0, ALB 5xx aumentou).
5. **Verificação de integridade dos negócios:** para o cenário de venda, validar que total vendido ≤ capacity (sem overbooking) consultando a base (ou logs de emissão).
6. **Análise de resiliência:** tempo de recuperação após falha, taxa de erros durante e pós falha, se há mensagens de fila acumulada.
7. **Geração de gráficos:** latência p95 ao longo do tempo, req/s real, taxa de erro por segundo, CPU da app. Usar janelas de 1m/5m para suavizar ruído.

### 5.8 Critérios de decisão e ações corretivas

* **Passou:** se todos os critérios de aceitação forem atendidos; gerar relatório e planejar rollout/reteste.
* **Falha moderada:** problemas de latência ou pequenos throttles → ajustar capacidade (DynamoDB on-demand / increase RCUs/WCUs), revisar consultas/índices e reexecutar.
* **Falha crítica:** erros massivos (5xx > 5%) ou overbooking detectado → suspender testes, analisar logs de transação, aplicar correção e reexecutar em ambiente isolado.

### 5.9 Tabela resumo: pré-condição / ação do teste / resultado esperado

| Cenário                    | Pré-condição (estado inicial)                                      | O que o teste irá realizar                                                           | Resultado esperado                                                                                   |
| -------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| **Préliminar (GET event)** | Endpoint `GET /events/{id}` acessível (curl 200)                   | 60s, 40 req/s contra `GET /events/...`                                               | 100% 200 OK; p(95) < 1000ms; confirm RPS atingido \~40 req/s                                         |
| **A — Venda Massiva**      | Evento com `capacity=10000` e tickets criados; pool JWT disponível | 120s, \~84 req/s de `POST /buyTicket` (1 ingresso/req) totalizando \~10k requisições | ≥ 99% compras bem-sucedidas; p(95) ≤ 800–1200ms (ajustável); sem overbooking (total emitido ≤ 10000) |
| **B — Ramp-up**            | Mesmo evento; infraestrutura monitorada                            | Ramp-up 0→84 rps em 60s; manter 60s; ramp-down 60s                                   |                                                                                                      |


## 6. Cenários de Teste

Os cenários solicitados: A (massiva), B (ramp-up) e C (spike).

### 6.1. Cenário A: Venda massiva (objetivo principal)

* **Objetivo:** executar 10.000 compras (1 ingresso = 1 requisição de compra) em 2 minutos.
* **Taxa requerida:** 10,000 / 120 s = **≈ 83,33 req/s** → arredondar para **84 req/s**.
* **Executor recomendado (k6):** `constant-arrival-rate` com `rate=84`, `duration=120s`.
* **Pré-condição:** evento com `capacity=10000` e tickets criados; pool de tokens JWT disponível.
* **Métricas:** req/s real, p50/p95/p99, http errors, ALB target latency, DynamoDB throttles, EC2 CPU.
* **Critério de sucesso:** ≥ 99% das compras bem-sucedidas (ou erro ≤ 1%); p95 ≤ SLA (ver seção 5.2).

### 6.2. Cenário B: Ramp-up controlado

* **Objetivo:** verificar comportamento do sistema durante aumento gradual de carga.
* **Fluxo:** ramp-up 0 → 84 rps em 60s; manter 84 rps por 60s; ramp-down 60s.
* **Verificar:** autoscaling (se existirem ASGs), latências aumentadas, conexão com DB.

### 6.3. Cenário C: Spike (stress peak)

* **Objetivo:** avaliar degradação e recuperação quando há um pico instantâneo.
* **Fluxo:** 2× pico (≈168 rps) por 30s.
* **Verificar:** aumento de erros 5xx, latência, comportamento do sistema pós-spike.


## 7. Scripts e comandos (k6)

**Script base (resumo):** o script que foi fornecido ao cliente (`load_test_tickets.js`) implementa a criação do evento (setup), criação de usuários e execução das compras, e um script preliminar para 2 rotas.

### 7.1. Comando exemplo: Cenário A (massive_sale)

```bash
NUM_USERS=500 EVENT_CAPACITY=10000 SCENARIO=massive_sale \
 BASE_URL="http://meu-projeto-dev-alb-1594288689.us-east-1.elb.amazonaws.com" \
 k6 run load_test_tickets.js
```

### 7.2. Como salvar o resultado do k6

```bash
k6 run --out json=resultado_prelim.json prelim_two_routes.js
```

## 8. Coleta de métricas

**CloudWatch** é a opção mais direta (coleta EC2, ALB e DynamoDB nativamente).
Exemplo de comandos AWS CLI (substitua `InstanceId` / `LoadBalancer`):

```bash
# CPU EC2 (últimos 10 minutos)
aws cloudwatch get-metric-statistics --namespace AWS/EC2 --metric-name CPUUtilization \
 --dimensions Name=InstanceId,Value=i-XXXXXXXXXXXX --start-time 2025-09-14T19:50:00Z --end-time 2025-09-14T20:00:00Z --period 60 --statistics Average

# ALB 5xx
aws cloudwatch get-metric-statistics --namespace AWS/ApplicationELB --metric-name HTTPCode_Target_5XX_Count \
 --dimensions Name=LoadBalancer,Value=app/meu-projeto-dev-alb/XXXXXXXX --start-time ... --end-time ... --period 60 --statistics Sum
```



## 9. Visualização com Prometheus + Grafana

### 9.1. Dashboard Grafana — PulseStage — Starter (JSON)

O seguinte código foi utilizado para geração do dashboard do Grafana da aplicação

```json
{
  "title": "PulseStage — Starter",
  "uid": "pulsestage-starter",
  "schemaVersion": 38,
  "version": 1,
  "editable": true,
  "time": { "from": "now-1h", "to": "now" },
  "tags": ["starter","prometheus"],
  "templating": {
    "list": [
      { "type":"datasource","name":"DS_PROMETHEUS","label":"Prometheus","query":"prometheus",
        "current":{"selected":true,"text":"Prometheus","value":"Prometheus"} },
      { "type":"query","name":"job","label":"Job","datasource":"${DS_PROMETHEUS}",
        "query":"label_values(up, job)","refresh":1,"includeAll":true,"multi":true }
    ]
  },
  "panels": [
    { "type":"stat","title":"Targets UP","gridPos":{"h":6,"w":6,"x":0,"y":0},
      "datasource":"${DS_PROMETHEUS}","targets":[{"expr":"sum(up)","refId":"A"}],
      "options":{"reduceOptions":{"calcs":["lastNotNull"]}} },
    { "type":"stat","title":"Targets DOWN","gridPos":{"h":6,"w":6,"x":6,"y":0},
      "datasource":"${DS_PROMETHEUS}","targets":[{"expr":"sum(1 - up)","refId":"A"}],
      "options":{"reduceOptions":{"calcs":["lastNotNull"]}} },
    { "type":"timeseries","title":"UP by job","gridPos":{"h":9,"w":12,"x":0,"y":6},
      "datasource":"${DS_PROMETHEUS}",
      "targets":[{"expr":"sum by (job) (up{job=~\"$job\"})","refId":"A"}] },
    { "type":"timeseries","title":"Scrape duration (max by job)","gridPos":{"h":9,"w":12,"x":0,"y":15},
      "datasource":"${DS_PROMETHEUS}",
      "targets":[{"expr":"max by (job) (scrape_duration_seconds{job=~\"$job\"})","refId":"A"}] }
  ]
}
```

### 9.2 Grafana provisioning (dashboards provider & datasource)

Para provisionar dashboards automaticamente foi utilziado estes arquivos no container/host do Grafana:

**Providers:**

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
      path: /var/lib/grafana/dashboards
      recursive: true
```

**Datasource:**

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

> Após criar os arquivos, reinicie o Grafana (`systemctl restart grafana-server` ou `docker restart <grafana-container>`). O Grafana importará o dashboard automaticamente do diretório especificado.

### 9.3 Prometheus configuration (`prometheus.yml`)

este arquivo é responsável pelo funcionamento do Prometheus:

```yaml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  # - "first_rules.yml"
  # - "second_rules.yml"

scrape_configs:
  - job_name: "prometheus"
    static_configs:
      - targets: ["localhost:9090"]

  - job_name: "auth-service"
    static_configs:
      - targets: ["auth:8084"]
    metrics_path: "/api/auth/metrics"
    scrape_interval: 15s

  - job_name: "events-service"
    static_configs:
      - targets: ["events_service:8000"]
    metrics_path: "/metrics"
    scrape_interval: 15s

  - job_name: "tickets-service"
    static_configs:
      - targets: ["tickets_service:8001"]
    metrics_path: "/metrics"
    scrape_interval: 15s

  - job_name: "booking-service"
    static_configs:
      - targets: ["booking_service:8002"]
    metrics_path: "/metrics"
    scrape_interval: 15s

  - job_name: "payment-service"
    static_configs:
      - targets: ["payment_service:3001"]
    metrics_path: "/metrics"
    scrape_interval: 15s
```

> Reinicie o Prometheus após alterar o arquivo: `systemctl restart prometheus` ou reiniciar o container.


### 9.5. Painéis do dashboard e o que observar durante os testes

* **Targets UP / DOWN (stat):** mostra se Prometheus está conseguindo _scrapear_ os serviços. Se DOWN durante testes longos, investigue network/timeout.
* **UP by job (timeseries):** útil para verificar se alguma instância específica começou a ficar indisponível.
* **Scrape duration (max by job):** se subir muito, pode indicar endpoints lentos para coletar métricas.

Durante cada execução de teste (A/B/C) observe simultaneamente:

* throughput (req/s) e erros/s no Prometheus (painel do job),
* p95 latency por job,
* CPU da máquina do serviço (node\_exporter) e EC2 do gerador,
* DynamoDB throttles (se exportados) ou via CloudWatch exporter.

## 10. Relatório de resultados

A partir desta seção, não há mais que a estrutura para o relatório de testes. Durante o processo de implementação da solução, ocorreu um erro no gerenciamento do backend que impossibilitou ao Load Balancer manipular corretamente as instâncias. Tal erro afetou gravemente a capacidade do sistema de escalabilidade e, mais que isso, impediu a realização dos testes. Ainda nesse contexto, a instância original (da qual foi feita a AMI) também parou de funcionar devido ao mesmo problema com a gestão das portas. O erro não foi resolvido em tempo hábil para a entrega. nesse sentido, o relatório se encerra aqui. 

### 10.1. Resumo do teste

* Data do teste: **YYYY-MM-DD HH\:MM**
* Cenário testado: (A / B / E / D)
* Total de requisições: X
* Taxa média (req/s): Y
* Sucesso (%): Z%

### 10.2 Resultados principais 

| Métrica                  | Valor observado |     Meta / Aceitação |
| ------------------------ | --------------: | -------------------: |
| Total requisições        |           |               10.000 |
| Req/s média              |             |                    |
| HTTP 2xx                 |        |                 |
| HTTP 5xx                 |             |                  |
| p50 latency (ms)         |              |                 |
| p95 latency (ms)         |              |                 |
| p99 latency (ms)         |            |                    |
| EC2 CPU (máx)            |              |          |
| DynamoDB ThrottledWrites |              |  |


### 10.3 Análise de desempenho e identificação de gargalos

---

### 10.4 Resiliência (comportamento sob falhas)

---

### 10.5 Recomendações (priorizadas)

---

## 11. Anexos 

* **Scripts:** [`load_test_tickets.js`](../apps/observability/load_test_tickets.js) (fluxo de compra)
* **Comandos:** instalação k6, execução e coleta CloudWatch (exemplos acima).
* **Painéis Grafana:** [grafana/dashboards](../apps/observability/grafana/dashboards/)
* **Prometheus:** [prometheus.yml](../apps/prometheus.yml) e [provisioning/datasource](/apps/observability/grafana/provisioning/datasources/prometheus.yml)

