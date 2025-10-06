# Testes de Carga e Observabilidade

Neste arquivo é descrito o planejamento e a execução dos testes de carga finais realizados no sistema, bem como as ferramentas de observabilidade utilizadas para monitorar o desempenho e a saúde do sistema durante esses testes.

## Planejamento dos Testes de Carga

<!-- Descreva o planejamento dos testes de carga, incluindo os objetivos, métricas a serem monitoradas, cenários de teste e ferramentas utilizadas. -->

## Execução dos Testes de Carga

<!-- Detalhe a execução dos testes de carga, incluindo os resultados obtidos, análise de desempenho e quaisquer problemas encontrados. -->

## Ferramentas de Observabilidade

Durante os testes de carga e monitoramento do sistema, foi implementada uma stack de observabilidade composta por **Prometheus** e **Grafana**, permitindo a coleta, armazenamento e visualização de métricas em tempo real.

Todo o código fonte pode ser encontrado no caminho: `apps/observability`.

---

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

---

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

---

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

---

### Visualização

A seguir, é possível observar a apresentação visual do dashboard no Grafana, destacando os principais indicadores de desempenho monitorados durante os testes de carga.

<br>
<div align="center">
    <sub>Figura x - Visualização no grafana</sub>
    <br>
    <img src="" width="75%" alt="Visualização no grafana">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

### Resumo

| Ferramenta | Função | Configuração | Visualização |
|-------------|---------|--------------|---------------|
| **Prometheus** | Coleta e armazena métricas do sistema | `datasources.yml` | Dados brutos e séries temporais |
| **Grafana** | Visualiza e analisa as métricas coletadas | `dashboards.yml` | Painel “PulseStage — Monitoramento de Serviços” |
| **Métricas Principais** | Latência, throughput, erros/segundo, uso de CPU | `000-starter.json` | Indicadores consolidados e atualizados em tempo real |

**Conclusão:**  
A integração entre Prometheus e Grafana atendeu plenamente aos requisitos de visualização de indicadores de observabilidade.

Durante os testes de carga, foi possível acompanhar em tempo real as métricas de **latência**, **throughput**, **erros por segundo** e **uso de CPU**, garantindo visibilidade completa sobre o comportamento e desempenho do sistema.