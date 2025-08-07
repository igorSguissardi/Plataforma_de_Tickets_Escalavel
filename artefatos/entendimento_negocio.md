# Introdução

# Matriz de Risco

# Canvas Proposta de Valor

# Análise Financeira

Uma análise financeira é um processo sistemático de avaliação dos aspectos econômicos de um projeto ou empreendimento, que envolve o estudo detalhado de investimentos necessários, custos operacionais, receitas projetadas. Esta ferramenta é fundamental para tomada de decisões estratégicas, permitindo aos gestores da PulseStage compreender a perspectiva financeira do projeto e sua capacidade de gerar valor ao longo do tempo.

Esta análise financeira contempla uma avaliação dos componentes tecnológicos necessários para o desenvolvimento de um aplicativo de venda de ingressos, incluindo a infraestrutura de nuvem AWS, estimativas de custos de desenvolvimento durante o período de MVP (10 semanas), projeções de receitas e despesas operacionais para o primeiro ano de operação. O foco principal está na capacidade de suportar alta demanda simultânea de usuários, especialmente durante picos de vendas de ingressos.

As análises sobre a PulseStage, foram realizadas base nas informações técnicas e de mercado disponíveis, utilizando dados reais de precificação da AWS e benchmarks da indústria de tecnologia para fornecer estimativas precisas e fundamentadas para o projeto.

## Custos

Nesse tópico está descrito qual é a necessidade de investimento por parte da PulseStage para que o projeto possa ocorrer.
Adendo: As contas financeiras serão feitas em dolares americanos e ao final da conta ela será convertida para o real brasileiro.

### 1. Instâncias de Processamento (EC2)

Recomendação: EC2 c5.2xlarge (8 vCPUs, 16 GB RAM)

Quantidade: 6 instâncias (distribuídas em 3 AZs)
Custo mensal: $0.34/hora ×24h × 30dias × 6instâncias = $1,468.80/mês

Custo de utilização durante o desenvolvimento do MVP (10 semanas): $3.672,5/mês
Justificativa: As instâncias c5.2xlarge são otimizadas para compute-intensive workloads, ideais para aplicações que precisam processar muitas requisições simultâneas. Com 6 instâncias, você terá capacidade para ~8.300 requisições por instância, totalizando cerca de 50.000 requisições simultâneas com margem de segurança.

### 2. Load Balancer (Application Load Balancer)

Recomendação: Application Load Balancer (ALB)

Custo mensal: 16.20(taxafixa) + 0.008/LCU-hour

Estimativa total: $45/mês (considerando tráfego médio-alto)
Custo de utilização durante o desenvolvimento do MVP (10 semanas): $112,5
Justificativa: O ALB distribui automaticamente o tráfego entre suas instâncias EC2, oferece health checks e integração nativa com outros serviços AWS.

### 3. Banco de Dados (RDS)

Recomendação: RDS PostgreSQL Multi-AZ (db.r5.xlarge)

Especificações: 4 vCPUs, 32 GB RAM, 500 GB SSD

Custo mensal: $520/mês
Custo de utilização durante o desenvolvimento do MVP (10 semanas): $1.300/mês

Justificativa: PostgreSQL oferece excelente performance para transações ACID críticas (como compra de ingressos), e a configuração Multi-AZ garante alta disponibilidade.

### 4. Cache 

Recomendação: ElastiCache Redis (cache.r5.large)

Especificações: 2 vCPUs, 13.07 GB RAM

Custo mensal: $150/mês
Custo de utilização durante o desenvolvimento do MVP (10 semanas): $375/mês

Justificativa: Redis reduzirá significativamente a latência das consultas frequentes e aliviará a carga no banco principal durante picos de acesso

### 5. Armazenamento de Arquivos

Recomendação: S3 Standard + CloudFront CDN

Justificativa: Armazenamento de imagens de eventos, documentos e assets estáticos. CloudFront garante entrega rápida globalmente.

CloudFront CDN:
Custo estimado: $50/mês (para 1TB de transferência)

S3 Storage:
Custo estimado: $25/mês (para assets, imagens, backups)

Custo de utilização de ambas as tecnologias durante o desenvolvimento do MVP (10 semanas): $187,5/mês

### Custo de Mão de Obra

A equipe consiste por 7 programadores juniors, que trabalharão 3 horas diárias no projeto (em dias úteis), durante 10 semanas.

Cálculo Detalhado
**Horas trabalhadas por desenvolvedor:**

Horas diárias: 3 horas
Horas semanais: 3 × 5 = 15 horas
Horas totais (10 semanas): 15 × 10 = 150 horas

**Custo por desenvolvedor:**

Custo individual: 150 horas × $4.2 = $630
**Custo total da equipe:**

Custo total: 7 desenvolvedores × $ 630 = $ 4.410

### Conclusão sobre os investimentos

Esta arquitetura oferece uma boa base para suportar 50.000 requisições simultâneas com margem para crescimento. O investimento inicial de ~$93K para o MVP é significativo, mas a infraestrutura escalável da AWS permite ajustar custos conforme o crescimento do negócio.

Para otimizar custos iniciais, considere começar com instâncias menores e implementar auto-scaling conforme a demanda real, permitindo um crescimento orgânico e sustentável do projeto.

# Análise de Impacto
