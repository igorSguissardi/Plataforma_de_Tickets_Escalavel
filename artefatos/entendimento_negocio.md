# Introdução

# Matriz de Risco

# Canvas Proposta de Valor

# Análise Financeira


&emsp;Uma análise financeira é um processo sistemático de avaliação dos aspectos econômicos de um projeto ou empreendimento, que envolve o estudo detalhado de investimentos necessários, custos operacionais e receitas projetadas. Esta ferramenta é fundamental para tomada de decisões estratégicas, permitindo compreender a perspectiva financeira do projeto e sua capacidade de gerar valor ao longo do tempo.

&emsp;Esta análise financeira contempla uma avaliação dos componentes tecnológicos necessários para o desenvolvimento de um aplicativo de venda de ingressos. Para este projeto, optou-se por um desenvolvimento totalmente focado em sistemas distribuídos, utilizando primariamente a infraestrutura de nuvem AWS. Por fins de educação e otimização de recursos, a opção de desenvolvimento em servidores on-premise foi intencionalmente descartada, priorizando a escalabilidade e flexibilidade que apenas a nuvem oferece. A análise incluirá estimativas de custos de desenvolvimento durante o período de MVP (10 semanas), projeções de receitas e despesas operacionais para o primeiro ano de operação. O foco principal está na capacidade de suportar alta demanda simultânea de usuários, especialmente durante picos de vendas de ingressos.

&emsp;As análises sobre a previsão de custos do projeto foram realizadas com base nas informações técnicas e de mercado disponíveis, utilizando dados reais de precificação da AWS e benchmarks da indústria de tecnologia para fornecer estimativas precisas e fundamentadas para o projeto.

## Custos

&emsp;Nesse tópico está descrito qual é a necessidade de investimento para que o projeto possa ocorrer. Tenha em vista, que os preços deste cálculo foram estimados com base nos preços calculados nos servidores da AWS que estão localizados no norte do estado da Virgínia, nos Estados Unidos. 

&emsp;*Adendo*: Os cálculos financeiros serão feitas em dólares americanos, devida a maior disponibilidade de dados financeiros calculados nessa moeda, ja que a calculadora de preços oficial da AWS calcula as estimativas em dólar e ao final da conta ela será convertida para o real brasileiro.[[7]](#referências).

### 1. Instâncias de Processamento (EC2)
Especificações tecnológicas:
EC2 c5d.2xlarge (8 vCPUs, 16 GB RAM);

Quantidade de instâncias em momentos fora do pico (foram considerados em média 3 dias pos semana): 2 instâncias;

Quantidade de instâncias em momentos de tráfego em pico (considerei o pico em médita 4 dias na semana): 6 instâncias utilizada;

Custo mensal: $0.34/hora × 3128.5714 horas de instância no Mês = $1201/mês;[[7]](#referências).

Custo de utilização durante o desenvolvimento do MVP (10 semanas): $3.002,5;

Justificativa: Essas instâncias são os servidores virtuais que irão rodar a aplicação e suportar o grande tráfego de usuário. As instâncias c5.2xlarge são otimizadas para compute-intensive workloads, ideais para aplicações que precisam processar muitas requisições simultâneas. Com 6 instâncias, você terá capacidade para ~8.300 requisições por instância, totalizando cerca de 50.000 requisições simultâneas com margem de segurança.

### 2. Load Balancer (Application Load Balancer)
Especificações tecnológicas:
Application Load Balancer (ALB);

Custo mensal: 16.20(taxafixa) + 0.022/LCU-hour;

Estimativa total: $45/mês (considerando tráfego médio-alto);[[7]](#referências).

Custo de utilização durante o desenvolvimento do MVP (10 semanas): $149,5;

Justificativa: O ALB distribui automaticamente o tráfego entre suas instâncias EC2, oferece health checks e integração nativa com outros serviços AWS. Essa tecnologia da mais garantia que a aplicação terá maior disponibilidade.

### 3. Banco de Dados (RDS)
Especificações tecnológicas:
RDS PostgreSQL Multi-AZ (db.r5.xlarge ) ;

Especificações adicionais: 4 vCPUs, 32 GB RAM, 500 GB SSD;

Custo mensal: $520/mês;[[7]](#referências).

Custo de utilização durante o desenvolvimento do MVP (10 semanas): $1.300;

Justificativa: O Banco de dados serve para grandar as informação sobre eventos e os dados dos clientes. O banco de dadoPostgreSQL oferece excelente performance para transações ACID críticas (como compra de ingressos), e a configuração Multi-AZ garante alta disponibilidade.

### 4. Cache 
Especificações tecnológicas:
ElastiCache Redis (cache.r5.large);

Especificações adicionais: 2 vCPUs, 13.07 GB RAM;

Custo mensal: $150/mês;[[7]](#referências).

Custo de utilização durante o desenvolvimento do MVP (10 semanas): $375;

Justificativa: Redis reduzirá significativamente a latência das consultas frequentes e aliviará a carga no banco principal durante picos de acesso, garantindo assim uma maior disponibilidade do site.

### 5. Armazenamento de Arquivos
Especificações tecnológicas:
S3 Standard + CloudFront CDN;

Justificativa: Armazenamento de imagens de eventos, documentos e assets estáticos e se conecta ao banco de dado de maneira geral. CloudFront garante entrega rápida globalmente e baixa latência de entrega de dados.

CloudFront CDN:
Custo estimado: $50/mês (para 1TB de transferência);[[7]](#referências).

S3 Storage:
Custo estimado: $25/mês (para assets, imagens, backups);

Custo de utilização de ambas as tecnologias durante o desenvolvimento do MVP (10 semanas): $187,5;

### 6. Custo de Mão de Obra

A equipe consiste por 7 programadores juniors, que trabalharão 3 horas diárias no projeto (em dias úteis), durante 10 semanas.

Cálculo Detalhado
**Horas trabalhadas por desenvolvedor:**

A hora do desenvolvedor foi calculada com base na média estimada do salário de um desenvolvedor de software junior, no Brasil.[[8]](#referências).

Horas diárias: 3 horas
Horas semanais: 3 × 5 = 15 horas
Horas totais (10 semanas): 15 × 10 = 150 horas;

**Custo por desenvolvedor:**

Custo individual: 150 horas × $3.2 = $480;

**Custo total da equipe:**

Custo total: 7 desenvolvedores × $ 480 = $ 3.360;

## Custo total e Conclusão 
&emsp;Considerando todos os componentes necessários para o desenvolvimento e operação do MVP do aplicativo de venda de ingressos, o investimento total calculado foi de $8.374,5 dólares.

&emsp;Calculando com o valor do câmbio comercial do Dolar Americano comparado ao real, que no momento da escrita dessa documentação está R$5,4, e também considerando que não será colocada uma margem adicional de lucro sobre o valor calculado final, por esse projeto ter o viés acadêmico de educação, o custo total do projeto é de **R$45.222 reais**.

&emsp;Este valor engloba os custos de infraestrutura tecnológica, incluindo armazenamento de arquivos, sistema de cache, banco de dados, Load Balancer e instâncias de processamento, além dos recursos humanos representados pelos 7 desenvolvedores júnior que trabalharão odurante as 10 semanas de desenvolvimento. A soma destes elementos demonstra um investimento equilibrado entre tecnologia e capital humano, onde aproximadamente 40%(R$18.088,8) do valor total é destinado à mão de obra e 60% (R$27.133,2) aos recursos de infraestrutura em nuvem. Esta distribuição reflete uma estratégia adequada para um projeto de MVP, priorizando uma base tecnológica robusta capaz de suportar 50.000 requisições simultâneas, enquanto mantém custos de desenvolvimento controlados através de uma equipe enxuta e eficiente.

&emsp;Espera-se que o projeto reduza drasticamente as falhas técnicas em momentos críticos, evitando prejuízos que podem ultrapassar R$ 2 milhões por evento de alta demanda, com base nos dados passandos pelo cliente. Além disso, projeta-se maior conversão de vendas, redução de custos com infraestrutura, fidelização de clientes, expansão para novos mercados e conformidade com regulamentações como a LGPD. Considerando que o projeto apresenta um custo significativamente menor que a expectativa de não perda de recursos, projeta-se o retorno de investimento em um tempo breve, tornando esta solução não apenas tecnicamente viável, mas também economicamente vantajosa para a PulseStage.

# Análise de Impacto

# Referências

7. AWS. AWS Pricing Calculator. Disponível em: <https://calculator.aws/#/>.
8. Microlins Cursos Profissionalizantes. Disponível em: <https://www.microlins.com.br/blog/mercado-de-trabalho/quanto-ganha-um-programador-no-brasil/>.
‌