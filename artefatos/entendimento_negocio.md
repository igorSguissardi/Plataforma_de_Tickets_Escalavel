# Entendimento de Negócio

## 1. Matriz de avaliação de valor do Oceano Azul 

A estratégia Oceano Azul (Blue Ocean Strategy) é uma abordagem para criar novos mercados (o “oceano azul”) onde a competição é irrelevante, em vez de disputar mercados existentes e cheios de concorrentes (o “oceano vermelho”). Em vez de competir só por preço ou recursos, propõe-se a mudar os parâmetros do jogo: elimina-se fatores que não agregam valor, reduz-se outros, eleva os que importam e são criado novos elementos, o que resulta no quadro quadro ERRC (Eliminate-Reduce-Raise-Create). O objetivo dessa técnica é descobrir uma proposta de valor única e economicamente viável.

### 1.1 Resumo executivo

A PulseStage precisa transformar o seu produto legado que falha em picos de acesso em uma plataforma de bilheteria robusta, escalável e segura para eventos que tenham de 10k à 100k acessos simultâneos. A proposta de Oceano Azul aqui é mover a competição para um espaço onde a PulseStage seja percebida como a solução “de confiança para grandes eventos”, ao oferecer alta disponibilidade comprovada sob picos, antifraude dinâmico e modelo de receita transparente para organizadores e compradores.

### 1.2. Contexto do problema

A seguir, tem-se um resumo do problema que a PulseStage busca sanar:

- Sintoma: quedas, lentidão e perda de receita na abertura de vendas (picos).
- Causa técnica principal: arquitetura monolítica e infraestrutura sem escalabilidade horizontal, falta de estratégias de cache, controle de concorrência e práticas de resiliência.
- Risco de negócio: perda de confiança dos organizadores, risco reputacional e exposição a fraudes e ataques.
- Oportunidade: poucos players nacionais entregam confiança técnica demonstrada para picos na faixa de 10k—100k. Sendo assim, há espaço para diferenciar por confiabilidade técnica.

### 1.3. Contexto competitivo 

* **Ticketmaster:** grande player global; histórico de taxas e controvérsias relacionadas a tarifas, revenda e problemas em lançamentos massivos (mercado com reclamações públicas). Fonte: páginas de ajuda/explicação de taxas e reportagens sobre comportamento do mercado. ([help.ticketmaster.com][1.1], [The Week][1.2])
* **Sympla:** player líder no Brasil para diversos tipos de eventos; modelo de cobrança público (taxas por ingresso e taxas de processamento). Se preocupa com UX do organizador e integrações locais. ([ajuda.sympla.com.br][1.3], [produtores.sympla.com.br][1.4])

Esses players competem em preço, alcance e features; No contexto do Oceano azul, a estratégia não é “bater” apenas por preço, mas criar uma proposta de valor distinta (garantia de disponibilidade e antifraude).

### 1.4. Strategy Canvas

Analisando os principais competidores tendo como base alguns fatores comparativos, elaborou-se a Tabela 1, o qual elenca valores de 0 à 10 para cada fator com base na qualidade fornecida por cada competidor:

<div align="center">
<sub>Tabela 1 - Tabela de dados do Strategy Canvas</sub>

| Fator de competição                          | Ticketmaster (global) | Sympla (BR) | PulseStage (legado — situação atual) | Proposta PulseStage (Oceano Azul) |
| ---------------------- | :-------------------------------------: | :----------------------: | :----------------: | :-------------------------------: |
| Disponibilidade                               |                       8 |                      8 |                  5 |                                 9 |
| Confiabilidade / uptime em pico               |                       8 |                      6 |                  2 |                                 9 |
| Transparência de taxas                        |                       3 |                      5 |                  4 |                                 9 |
| Antifraude / controle de revenda              |                       6 |                      5 |                  3 |                                 9 |
| Escalabilidade (picos 10k–100k)               |                       8 |                      6 |                  2 |                                 9 |
| Time-to-market / deploy                       |                       6 |                      7 |                  3 |                                 7 |
| Acompanhamento do sistema para equipe técnica |                       6 |                      5 |                  3 |                                 9 |
| Personalização                                |                       8 |                      7 |                  4 |                                 9 |

<sup> Fonte: material produzido pelos autores (2025)</sup>
</div>

A partir das informações anteriores, elaborou-se o gráfico a seguir, na Figura 1, que permite uma visualização simplificada de como as forças e fraquezas de cada competidor se relacionam:

<div align="center">
<sub>Figura 1 - Strategy Canvas</sub>

![Strategy Canvas](/artefatos/assets/entendimento_negocio/Strategy%20Canvas.png)

<sup> Fonte: material produzido pelos autores (2025)</sup>
</div>

Nesse contexto, nota-se que a expectativa é que o projeto possa superar os competidores, principalmente em pontos que eles sejam menos proeminentes.

### 1.5 Quadro ERRC (Eliminate, Reduce, Raise, Create)

Para alcançar os objetivos anteriores, elaborou-se um Quadro ERRC, que agrupa pontos do contexto atual que devem ser eliminados, reduzidos, melhorados ou criados para que possa-se alcançar os níveis de excelência nos fatores citados anteriormente. A Figura 2 traz o quadro em questão:

<div align="center">
<sub>Figura 2 - ERRC Grid</sub>

![ERRC Grid](/artefatos/assets/entendimento_negocio/errc_canvas.png)

<sup> Fonte: material produzido pelos autores (2025)</sup>
</div>

## 2. Matriz de Risco do Projeto

&nbsp;&nbsp;&nbsp;&nbsp;A Matriz de Risco é uma ferramenta usada no processo de desenvolvimento de projetos que facilita a identificação, análise e priorização de riscos que podem impactar os resultados esperados ([PMI, 2017](https://www.pmi.org/pmbok-guide-standards/foundational/pmbok)). No contexto do projeto, essa metodologia tem como objetivo antecipar possíveis obstáculos, propondo estratégias que minimizem os impactos negativos e, ao mesmo tempo, explorem oportunidades que possam agregar valor ao projeto.
&nbsp;&nbsp;&nbsp;&nbsp;Nesse contexto, visando maximizar a chance de sucesso do projeto, elaborou-se a matriz de risco-oportunidade presente na Figura 3. Ela correlaciona a probabilidade de um evento ocorrer com o impacto que ele pode causar, classificando visualmente a criticidade de cada item.

&nbsp;&nbsp;&nbsp;&nbsp;Para detalhar os itens apresentados na figura, os Quadros 2 e 3 funcionam como uma legenda detalhada. O Quadro 2 descreve as ameaças, sua análise e os planos de contenção, enquanto o Quadro 3 descreve as oportunidades, seus benefícios esperados e as ações propostas para seu aproveitamento.

<br>
<div align="center">
    <sub>Figura 3 - Matriz de Risco do projeto</sub>
    <br>
    <img src="./assets/entendimento_negocio/matrixRisco.png" width="100%" alt="Matriz de Risco do projeto">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

### Quadro 2 - Matriz de risco

| \#   | Ameaças                                                        | Análise do Risco                                                                                                   | Nível de Risco | Probabilidade de acontecer | Plano de Ação                                                                                                    |
|-----|----------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------|----------------|----------------------------|------------------------------------------------------------------------------------------------------------------|
| 01  | Instabilidades no sistema durante picos de acesso              | Pode ocasionar quedas de sistema, lentidão e perda de receita.                                                     | Muito Alto     | 90%                        | Implementar mecanismos de autoescalabilidade, monitoramento em tempo real e testes de carga para garantir estabilidade durante picos de acesso. |
| 02  | Falta de escalabilidade e segurança da infraestrutura atual    | Expõe a empresa a riscos financeiros e reputacionais, além de vulnerabilidades a fraudes e ataques.                | Muito Alto     | 70%                        | Migrar para uma infraestrutura em nuvem com recursos escaláveis e aplicar práticas avançadas de segurança, como criptografia e controle de acesso. |
| 03  | Não conformidade com regulamentações como a LGPD               | A falta de segurança adequada expõe a empresa a riscos legais.                                                     | Alto           | 70%                        | Realizar auditorias de conformidade, implementar políticas de proteção de dados e garantir que todos os processos estejam alinhados à LGPD. |
| 04  | Perda de receita por falhas técnicas durante eventos de alta demanda | Os prejuízos podem ultrapassar R$ 2 milhões por evento.                                                        | Muito Alto     | 30%                        | Realizar testes de estresse e simulações de eventos críticos, além de implementar redundância e planos de contingência para minimizar perdas. |
| 05  | Falha no teste de carga durante a Prova de Conceito            | A plataforma pode não demonstrar a escalabilidade necessária sob alta demanda, comprometendo a validação do projeto.| Muito Alto           | 50%                        | Planejar e executar testes de carga rigorosos, ajustando a arquitetura conforme os resultados para garantir a validação do projeto. | 
| 06  | Problemas na arquitetura de microsserviços                     | A complexidade da arquitetura pode gerar dificuldades no desenvolvimento e manutenção.                             | Alto           | 30%                        | Elaborar documentação detalhada, promover treinamentos internos e adotar ferramentas de gerenciamento de microsserviços para facilitar o desenvolvimento e manutenção. |
| 07  | Falta de experiência técnica da equipe de projeto             | Pode atrasar o desenvolvimento e comprometer a qualidade da solução.                                               | Moderado       | 50%                        | Investir em capacitação, treinamentos específicos e buscar apoio de especialistas externos para acelerar o aprendizado da equipe. |
| 08  | Falhas na camada de segurança da API                           | Pode permitir acessos indevidos aos dados e comprometer a privacidade dos alunos.                                  |  Alto     | 90%                        | Implementar autenticação robusta, monitoramento de acessos e realizar testes de segurança periódicos para identificar e corrigir vulnerabilidades. |
| 09  | Problemas de integrações entre microserviços                   | Integrações mal implementadas podem causar falhas na comunicação entre sistemas, impactando funcionalidades essenciais. | Alto           | 50%                        | Adotar padrões de integração, realizar testes automatizados e monitoramento contínuo das integrações para garantir o funcionamento correto. |
| 10  | Dependência de terceiros (APIs, serviços externos)              | Falhas ou mudanças em serviços externos podem impactar o funcionamento da solução.                                 | Muito Alto           | 10%                        | Monitorar contratos, ter alternativas e realizar testes de fallback para garantir continuidade do serviço. |
| 11  | Falhas na gestão de dados (backup, integridade, recuperação)    | Problemas na integridade, backup ou recuperação de dados podem causar perdas significativas.                       | Moderado     | 30%                        | Implementar rotinas de backup, testes de recuperação e monitoramento de integridade dos dados. |

<br>

<div align="center">
    <sub>Fonte: Material produzido pelos autores (2025)</sub>
</div>

<br>

### Quadro 3 - Matriz de oportunidades 

| \#   | Oportunidades                                   | Benefícios Esperados                                                                 | Nível de impacto | Probabilidade de Ocorrer | Plano de Aproveitamento |
|-----|-------------------------------------------------|--------------------------------------------------------------------------------------|------------------|-------------------------|-----------------------------------------------------------------------------------------------------------------------------|
| 01  | Aumentar a conversão de vendas                  | Maior receita e crescimento da empresa.                                              | Muito Alto       | 90%                     | Otimizar o funil de vendas, realizar testes A/B no fluxo de checkout e implementar promoções direcionadas. |
| 02  | Redução de custos com infraestrutura            | Otimização de recursos e maior rentabilidade.                                        | Muito Alto       | 50%                     | Adotar arquitetura serverless para picos de demanda, otimizar a alocação de recursos e usar instâncias reservadas na nuvem. |
| 03  | Fidelização de clientes                         | Melhor experiência de compra, levando à fidelização dos compradores de ingressos.      | Muito Alto       | 70%                     | Criar um programa de fidelidade, oferecer recomendações personalizadas e garantir um suporte pós-venda de alta qualidade. |
| 04  | Expansão para novos mercados                    | A plataforma permite a expansão para novos mercados (ex: eventos corporativos, shows internacionais, feiras de exposição). | Alto             | 50%                     | Realizar pesquisa de mercado, adaptar a plataforma para diferentes segmentos e criar campanhas de marketing direcionadas. |
| 05  | Melhoria na experiência do usuário              | Garantir uma jornada de compra mais rápida e intuitiva, com menos atritos no checkout e navegação simplificada. | Alto             | 90%                     | Realizar testes de usabilidade com usuários reais, melhorar a responsividade para dispositivos móveis e simplificar formulários. |

<br>

<div align="center">
    <sub>Fonte: Material produzido pelos autores (2025)</sub>
</div>

## 3. Canvas de Proposta de Valor

<div align="center">
  <sub>Figura x – Value Proposition Canvas</sub>

  <img src="assets/entendimento_negocio/Value Proposition Canvas.png" alt="Value Proposition Canvas" border="0">

  <sup>Fonte: Material produzido pelos autores (2025).</sup>
</div>

## 4. Análise Financeira

&emsp;Uma análise financeira é um processo sistemático de avaliação dos aspectos econômicos de um projeto ou empreendimento, que envolve o estudo detalhado de investimentos necessários, custos operacionais e receitas projetadas. Esta ferramenta é fundamental para tomada de decisões estratégicas, permitindo compreender a perspectiva financeira do projeto e sua capacidade de gerar valor ao longo do tempo.

&emsp;Esta análise financeira contempla uma avaliação dos componentes tecnológicos necessários para o desenvolvimento de um aplicativo de venda de ingressos. Para este projeto, optou-se por um desenvolvimento totalmente focado em sistemas distribuídos, utilizando primariamente a infraestrutura de nuvem AWS. Por fins de educação e otimização de recursos, a opção de desenvolvimento em servidores on-premise foi intencionalmente descartada, priorizando a escalabilidade e flexibilidade que apenas a nuvem oferece. A análise incluirá estimativas de custos de desenvolvimento durante o período de MVP (10 semanas), projeções de receitas e despesas operacionais para o primeiro ano de operação. O foco principal está na capacidade de suportar alta demanda simultânea de usuários, especialmente durante picos de vendas de ingressos.

&emsp;As análises sobre a previsão de custos do projeto foram realizadas com base nas informações técnicas e de mercado disponíveis, utilizando dados reais de precificação da AWS e benchmarks da indústria de tecnologia para fornecer estimativas precisas e fundamentadas para o projeto.

## Custos

&emsp;Nesse tópico está descrito qual é a necessidade de investimento para que o projeto possa ocorrer. Tenha em vista, que os preços deste cálculo foram estimados com base nos preços calculados nos servidores da AWS que estão localizados no norte do estado da Virgínia, nos Estados Unidos. 

&emsp;*Adendo*: Os cálculos financeiros serão feitas em dólares americanos, devida a maior disponibilidade de dados financeiros calculados nessa moeda, ja que a calculadora de preços oficial da AWS calcula as estimativas em dólar e ao final da conta ela será convertida para o real brasileiro.[[5]](#referências).

### 4.1. Instâncias de Processamento (EC2)
Especificações tecnológicas:
EC2 c5d.2xlarge (8 vCPUs, 16 GB RAM);

Quantidade de instâncias em momentos fora do pico (foram considerados em média 3 dias pos semana): 2 instâncias;

Quantidade de instâncias em momentos de tráfego em pico (considerei o pico em médita 4 dias na semana): 6 instâncias utilizada;

Custo mensal: $0.34/hora × 3128.5714 horas de instância no Mês = $1201/mês;[[5]](#referências).

Custo de utilização durante o desenvolvimento do MVP (10 semanas): $3.002,5;

Justificativa: Essas instâncias são os servidores virtuais que irão rodar a aplicação e suportar o grande tráfego de usuário. As instâncias c5.2xlarge são otimizadas para compute-intensive workloads, ideais para aplicações que precisam processar muitas requisições simultâneas. Com 6 instâncias, você terá capacidade para ~8.300 requisições por instância, totalizando cerca de 50.000 requisições simultâneas com margem de segurança.

### 4.2. Load Balancer (Application Load Balancer)
Especificações tecnológicas:
Application Load Balancer (ALB);

Custo mensal: 16.20(taxafixa) + 0.022/LCU-hour;

Estimativa total: $45/mês (considerando tráfego médio-alto);[[5]](#referências).

Custo de utilização durante o desenvolvimento do MVP (10 semanas): $149,5;

Justificativa: O ALB distribui automaticamente o tráfego entre suas instâncias EC2, oferece health checks e integração nativa com outros serviços AWS. Essa tecnologia da mais garantia que a aplicação terá maior disponibilidade.

### 4.3. Banco de Dados (RDS)
Especificações tecnológicas:
RDS PostgreSQL Multi-AZ (db.r5.xlarge ) ;

Especificações adicionais: 4 vCPUs, 32 GB RAM, 500 GB SSD;

Custo mensal: $520/mês;[[5]](#referências).

Custo de utilização durante o desenvolvimento do MVP (10 semanas): $1.300;

Justificativa: O Banco de dados serve para guardar as informação sobre eventos e os dados dos clientes. O banco de dadoPostgreSQL oferece excelente performance para transações ACID críticas (como compra de ingressos), e a configuração Multi-AZ garante alta disponibilidade.

### 4.4. Cache 
Especificações tecnológicas:
ElastiCache Redis (cache.r5.large);

Especificações adicionais: 2 vCPUs, 13.07 GB RAM;

Custo mensal: $150/mês;[[5]](#referências).

Custo de utilização durante o desenvolvimento do MVP (10 semanas): $375;

Justificativa: Redis reduzirá significativamente a latência das consultas frequentes e aliviará a carga no banco principal durante picos de acesso, garantindo assim uma maior disponibilidade do site.

### 4.5. Armazenamento de Arquivos
Especificações tecnológicas:
S3 Standard + CloudFront CDN;

Justificativa: Armazenamento de imagens de eventos, documentos e assets estáticos e se conecta ao banco de dado de maneira geral. CloudFront garante entrega rápida globalmente e baixa latência de entrega de dados.

CloudFront CDN:
Custo estimado: $50/mês (para 1TB de transferência);[[5]](#referências).

S3 Storage:
Custo estimado: $25/mês (para assets, imagens, backups);

Custo de utilização de ambas as tecnologias durante o desenvolvimento do MVP (10 semanas): $187,5;

### 4.6. Custo de Mão de Obra

A equipe consiste por 7 programadores juniors, que trabalharão 3 horas diárias no projeto (em dias úteis), durante 10 semanas.

Cálculo Detalhado
**Horas trabalhadas por desenvolvedor:**

A hora do desenvolvedor foi calculada com base na média estimada do salário de um desenvolvedor de software junior, no Brasil.[[6]](#referências).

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

&emsp;Este valor engloba os custos de infraestrutura tecnológica, incluindo armazenamento de arquivos, sistema de cache, banco de dados, Load Balancer e instâncias de processamento, além dos recursos humanos representados pelos 7 desenvolvedores júnior que trabalharão durante as 10 semanas de desenvolvimento. A soma destes elementos demonstra um investimento equilibrado entre tecnologia e capital humano, onde aproximadamente 40%(R$18.088,8) do valor total é destinado à mão de obra e 60% (R$27.133,2) aos recursos de infraestrutura em nuvem. Esta distribuição reflete uma estratégia adequada para um projeto de MVP, priorizando uma base tecnológica robusta capaz de suportar 50.000 requisições simultâneas, enquanto mantém custos de desenvolvimento controlados através de uma equipe enxuta e eficiente.

&emsp;Espera-se que o projeto reduza drasticamente as falhas técnicas em momentos críticos, evitando prejuízos que podem ultrapassar R$ 2 milhões por evento de alta demanda, com base nos dados passados pelo cliente. Além disso, projeta-se maior conversão de vendas, redução de custos com infraestrutura, fidelização de clientes, expansão para novos mercados e conformidade com regulamentações como a LGPD. Considerando que o projeto apresenta um custo significativamente menor que a expectativa de não perda de recursos, projeta-se o retorno de investimento em um tempo breve, tornando esta solução não apenas tecnicamente viável, mas também economicamente vantajosa para a PulseStage.

## 5. Impactos do Projeto na perspectiva dos ODS

Esta seção tem como objetivo analisar o impacto do projeto desenvolvido na perspectiva dos Objetivos de Desenvolvimento Sustentável (ODS). Os ODS são um conjunto de 17 objetivos formulados pela Organização das Nações Unidas (ONU) como parte da Agenda 2030 para orientar ações com o propósito de erradicar a pobreza, preservar o meio ambiente e trazer mais igualdade para a sociedade [[7]](#referências). Nesse sentido, analisa-se como projetos de computação em nuvem estão relacionado à esses objetivos, contribuindo ou se opondo a eles.

## 5.1. Perspectiva ambiental

No contexto da computação em nuvem os data centers, centros de processamento de dados, são responsáveis por grande parte do impacto ambiental no campo. Essas instalações exigem grandes quantidades de energia para funcionar e refrigerar servidores, além de grandes volumes de água e uso de materiais (como metais extraídos por mineração) na para sua construção e manutenção. Nesse contexto, segundo a Agência Internacional de Energia [[8]](#referências), estima-se que, em 2024, o consumo elétrico dos data centers globais alcançou cerca de 415 TWh (consumo até 50 vezes maior que prédios comerciais convencionais [[9]](#referências)), aproximadamente 1,5% do total mundial, com expectativa de chegar à 945 TWh em 2030. 

Ademais, o uso de água por esses centros é igualmente elevado. Em 2023, o consumo total de água por data centers foi de quase 600 bilhões de litros de água em toda o seu ciclo de vida (fabricação de componentes, montagem, manutenção etc.), enquanto estima-se que até 2030 os data centers poderão consumir até 1200 bilhões de litros de água por ano [[8]](#referências). Segundo o UNDP LAC, um data center de pequeno porte pode usar até 25,5 milhões de litros de água por ano só para resfriamento, volume equivalente ao consumo anual de cerca de 300 mil pessoas [[9]](#referências).

Por outro lado, alguns trabalhos sugerem que a migração para a nuvem pode reduzir a pegada de carbono corporativa. Nesse sentido, a pesquisa da AWS em [[10]](#referências) mostrou que trocar data centers próprios por serviços em nuvem público pode cortar em até 88% a emissão de carbono das operações de TI de uma empresa. Tal estudo é relevante ao trazer a perspectiva de uso eficiente de recursos computacionais como uma maneira de redução dos impactos no meio ambiente causados por essas e outras tecnologias. Sendo assim, o uso eficiente da nuvem, especialmente se combinado com fonte renovável, tenderia a diminuir emissões por unidade de processamento. Entretanto, tal abordagem não elimina os impactos gerais: o aumento da computação exige cada vez mais energia e água, mesmo em nuvem.

## 5.2. Perspectiva social

Além dos impactos ambientais, data centers provocam consequências sociais decorrente das fortes alterações que trazem no contexto em que estão inseridos. Em geral, essas estruturas geram poucos empregos locais qualificados, mas consomem recursos públicos. Em lugares que o acesso à água ou energia são restritos, data centers competem diretamente por esses recursos com os moradores locais. Para além disso, [[10]](#referências) destaca os impactos à nível de indivíduo que são causados por data centers, como o aumento da poluição sonora, que pode resultar em transtornos como insônia, ansiedade e elevação na pressão arterial e níveis de cortisol (hormônio associado ao estresse). 

Quando analisamos outros pontos do ciclo de vida dos data centers, não se pode ignorar o seu processo de conclusão, no qual, são necessários diversos materiais que, muitas vezes, são extraídos em "condições extenuantes", e a fabricação dos componentes que compõe esses centros, que grande parte das vezes ocorrem em regiões do sul global, como em Taiwan, onde a mão de obra é barata e a legislação trabalhista insuficiente para garantir proteções legais aos trabalhadores [[10]](#referências).

## 5.3. Cenário brasileiro

Quando lançamos olhar sobre o Brasil, percebe-se que este emergiu como hub regional da computação em nuvem, concentrando aproximadamente 37% dos data centers da América Latina, incluindo os dois únicos “hyperscalers” (grandes centros de IA). Tal situação impõe pressão sobre recursos locais, trazendo a necessidade de regulação de tais ações em território nacional. Nesse cenário, a legislação brasileira condiciona a instalação a normas de eficiência (ISO 50001 via ANEEL) e gestão de resíduos eletrônicos para a construção e gestão de data centers a fim de reduzir os impactos seus impactos ambientais e sociais [[9]](#referências). Organizações como a Microsoft relatam em esforços para mitigar impactos no Brasil, usando em seus data centers em SP e RJ resfriamento a ar externo abaixo de 29,4 °C, e sistemas evaporativos de alta eficiência, buscando, assim, consumir apenas uma fração da água de métodos convencionais [[11]](#referências). Ainda no plano nacional, instituições e empresas privadas têm adotado certificações (ex.: LEED) e investimentos em energia renovável para que futuras expansões cumpram metas ambientais [[9]](#referências).

## 5.4. ODS e Sustentabilidade

O uso intensivo de energia elétrica, ligado ainda à emissão de gases de efeito estufa para sua produção, juntamente com os impactos sociais trazidos por sistemas de computação em nuvem no forçam a lançar um olhar crítico sobre o alinhamento dessas tecnologias no contexto da Agenda 2030 e os Objetivos de Desenvolvimento Sustentável. 

Nesse contexto, em primeira análise, é possível traçar a relação do tema com o ODS 7, Energia limpa e acessível, e 13, Ação contra a mudança global do clima. Quando tratamos desses dois objetivos, data centers de computação em nuvem se apresentam como forças opostas à sua realização devido à grande quantidade de energia elétrica consumida e sua pegada de carbono intensa (devido aos principais meios empregados na produção da energia que abastece esses centros [[8]](#referências)). Por sua vez, o alto consumo de água para resfriamento se relaciona aos ODS 6, Água potável e saneamento, e 11, Cidades e comunidades sustentáveis, demandando políticas de gerenciamento hídrico para que esse recurso possa ser utilizado de forma sustentável e sem afetar negativamente comunidades locais, conforme indicado na seção [5.2.](#referências). Iniciativas de “_green data center_” são apontadas como críticas para reduzir a pegada de carbono e alcançar metas climáticas globais [[12]](#referências). 

Ademais, quando analisamos outras etapas do ciclo de vida dos data centers, as etapas de produção e descarte de equipamentos desses centros estão fortemente ligadas ao ODS 12, Consumo e produção responsáveis. Os componentes eletrônicos usados para sua fabricação, desde sua extração, precisam ocorrer seguindo padrões regulatórios para conter os impactos ambientais associados (como no momento da mineração de metais e processo industrial para fabricação), bem como o impacto também social que o seu descarte gera. Ainda no contexto social, e levando em consideração os pontos apresentados anteriormente, nota-se que a necessidade de infraestrutura digital toca o ODS 9 (Indústria, inovação e infraestrutura) e 10 (Redução das desigualdades) no âmbito de desenvolvimento e democratização do acesso à novas tecnologias para as áreas que possuem data centers. Ainda nesse cenário, mais uma vez, observa-se como central nesse processo a criação de data centers capazes sustentáveis e com impactos menores sobre o meio ambiente, a fim de maximizar os impactos positivos controlando os seus danos ao meio ambiente e à sociedade.

## 5.5. Conclusão

### Conclusão

A análise apresentada evidencia que a expansão da computação em nuvem traz impactos ambíguos para o avanço da Agenda 2030: por um lado, oferece ganhos potenciais em eficiência e democratização de acesso a serviços digitais; por outro, impõe pressões significativas sobre recursos naturais (energia e água) e gera consequências sociais ao longo de seu ciclo de vida. Em termos dos ODS, o setor tensiona especialmente os objetivos relacionados à energia (ODS 7), clima (ODS 13), água (ODS 6) e consumo responsável (ODS 12), ao mesmo tempo em que pode contribuir para infraestrutura e redução de desigualdades (ODS 9 e ODS 10) se governado de forma consciente.

Diante disso, observa-se, como apresentado pelos trabalhos relacionados, que maximizar os benefícios da nuvem sem comprometer os ODS exige uma abordagem integrada, como a adoção de práticas de eficiência energética e de refrigeração, migração para matrizes renováveis, implantação de gestão hídrica responsável, promoção de economia circular para equipamentos e estabelecimento de mecanismos de governança e transparência que incluam indicadores ambientais e sociais. No contexto brasileiro, onde há concentração regional de data centers, essas medidas devem ser complementadas por políticas públicas e regulações que protejam recursos locais e garantam participação e benefício às comunidades impactadas [[9]](#referências).

Por fim, evidencia-se a necessidade que projetos e decisões de investimento incorporem avaliações de ciclo de vida e critérios de alinhamento com os ODS desde sua concepção, buscando privilegiar parcerias entre setor privado, sociedade civil e poder público para monitoramento contínuo e adaptação de práticas. As ações anteriores visam, nesse sentido, aproveitar o potencial transformador da computação em nuvem reduzindo seus riscos ambientais e sociais, orientando a expansão tecnológica para caminhos sustentáveis.

## Referências

1. TICKETMASTER. How are ticket prices and fees determined? - Ticketmaster Help. [s.d.]. Disponível em: https://help.ticketmaster.com/hc/en-us/articles/9663528775313-How-are-ticket-prices-and-fees-determined?utm_source=chatgpt.com. Acesso em: 14 ago. 2025.

2. THE WEEK. Why concert tickets cost so much. [s.d.]. Disponível em: https://theweek.com/culture-life/music/why-concert-tickets-cost-so-much?utm_source=chatgpt.com. Acesso em: 14 ago. 2025.

3. SYMPLA. Qual o custo para utilizar a Sympla? [s.d.]. Disponível em: https://ajuda.sympla.com.br/hc/pt-br/articles/204767415-Qual-o-custo-para-utilizar-a-Sympla?utm_source=chatgpt.com. Acesso em: 14 ago. 2025.

4. SYMPLA. Taxa Sympla - Quanto Custa. [s.d.]. Disponível em: https://produtores.sympla.com.br/quanto-custa/?utm_source=chatgpt.com. Acesso em: 14 ago. 2025.

5. AWS. AWS Pricing Calculator. Disponível em: <https://calculator.aws/#/>.

6. Microlins Cursos Profissionalizantes. Disponível em: <https://www.microlins.com.br/blog/mercado-de-trabalho/quanto-ganha-um-programador-no-brasil/>.

7. ONU. Objetivos de Desenvolvimento Sustentável | As Nações Unidas no Brasil. Disponível em: <https://brasil.un.org/pt-br/sdgs>.

8. INTERNATIONAL ENERGY AGENCY. Energy and AI. Paris: IEA, abril de 2025. Disponível em: https://iea.blob.core.windows.net/assets/dd7c2387-2f60-4b60-8c5f-6563b6aa1e4c/EnergyandAI.pdf. Acesso em: 11 ago. 2025

9. Data in the Clouds, Centers on the Ground: The Role of Data Centers in LAC’s Digital Future. Disponível em: <https://www.undp.org/latin-america/blog/data-clouds-centers-ground-role-data-centers-lacs-digital-future>.

10. MONSERRATE, S. G. The Cloud Is Material: On the Environmental Impacts of Computation and Data Storage. MIT Case Studies in Social and Ethical Responsibilities of Computing, n. Winter 2022, 27 jan. 2022. Disponível em: <https://mit-serc.pubpub.org/pub/the-cloud-is-material/release/2>. Acesso em 12 ago. 2025.

11 MICROSOFT BRASIL. Resumo de sustentabilidade e impacto social. Dez. 2020. Disponível em: <https://msftstories.thesourcemediaassets.com/sites/42/2021/10/MSFT-Sustainability-Summary-2020-Translation_v2.pdf>. Acesso em: 12 ago. 2025.

12. McDonald, Rosie; Ballan, Sara. Green Data Centers : Towards a Sustainable Digital Transformation - A Practitioner’s Guide (English). Washington, D.C. : World Bank Group. Disponível em <http://documents.worldbank.org/curated/en/099112923171023760>. Acesso em 12 ago. 2025.

