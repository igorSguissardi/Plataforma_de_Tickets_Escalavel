# Entendimento do Usuário - PulseStage

## 1. Introdução e Objetivos da Pesquisa

### 1.1. Contexto do Projeto
O PulseStage é uma plataforma de venda de ingressos que enfrenta desafios críticos de escalabilidade durante picos de acesso, especialmente na abertura de vendas para eventos de alta demanda. Com perdas que podem ultrapassar R$ 2 milhões por evento devido a falhas técnicas, torna-se essencial compreender profundamente a experiência do usuário em situações de pressão.

### 1.2. Objetivos da Pesquisa
Esta pesquisa teve como objetivo principal mapear o comportamento, expectativas e frustrações dos usuários em plataformas digitais de venda de ingressos, com foco específico em entender como usuários reagem a filas virtuais, lentidão e travamentos; identificar em que momentos os usuários desistem da compra; compreender tolerância a espera e necessidade de feedback; entender padrões de uso mobile vs desktop e mapear as frustrações mais críticas que impactam a experiência.

### 1.3. Justificativa
A compreensão do usuário é fundamental ao permitir a priorização de funcionalidades que realmente importam em momentos críticos, criando interfaces que reduzam ansiedade e abandono durante a compra. Para além disso, a pesquisa permite dimensionar corretamente a arquitetura para suportar comportamentos especÍficos e as reais necessidades do sistema. 

## 2. Pesquisa Qualitativa

### 2.1. Metodologia
Foram realizadas 5 entrevistas com usuários que compraram ingressos online nos últimos 12 meses. As entrevistas seguiram um roteiro semi-estruturado, permitindo exploração de experiências específicas.

### 2.2. Perfil dos Entrevistados

O perfil dos usuários entrevistados foi agrupado a seguir, no Quadro 1:

<div align="center">
<sub>Quadro 1 - Perfil dos entrevistado</sub>

| ID | Idade | Perfil | Frequência de Compra | Dispositivo Preferido |
|----|-------|--------|---------------------|---------------------|
| E1 | 23 | Fã de festivais | Mensal | Mobile |
| E2 | 35 | Pai de família | Trimestral | Desktop |
| E3 | 28 | Heavy user | Semanal | Ambos |
| E4 | 19 | Universitário | Mensal | Mobile |
| E5 | 42 | Casual | Anual | Desktop |

<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>

### 2.3. Principais pontos das entrevistas

#### **Comportamentos em Alta Pressão**
A partir das entrevistas, foram identificados comportamentos comuns que se repetiam entre os usuários consultado em momentos de alta pressão (primeiros instantes antes e após a abertura da venda de ingressos). Nesse contexto, 80% dos entrevistados relataram abrir várias abas/dispositivos simultaneamente, visando maximizar a chance de efetivar uma compra. Outro comportamento comum, compartilhado por cerca de 60% dos entrevistados, foi o de compras em grupos, nos quais o usuários relataram coordenar compras via WhatsApp com amigos. Por fim, foi relatado por todos os usuário um processo de preparação antecipada, no qual eles realizavam o login na plataforma e deixavam seus dados salvos antes da abertura das vendas.

Todos esses pontos revelam aspectos da mentalidade dos compradores de ingressos nos momentos iniciais de venda e pouco antes do seu início. Como relatado pelo Entrevistado 3:

> *"Eu entro 10 minutos antes, deixo tudo logado, cartão na mão, CPF copiado. É guerra!"*

#### **Pontos Críticos de Abandono**
As entrevistas foram esclarecedoras ao trazer os principais motivos que levam um usuário a abandonar o site de vendas e desistir da compra. Os motivos citados estÃo descritos a seguir:

1. **Fila virtual > 5 minutos** sem indicação de progresso;
2. **Erro no pagamento** após longa espera;
3. **Perda de sessão** durante o processo; e
4. **Falta de clareza** sobre disponibilidade de ingressos.

#### **Expectativas vs Realidade**

A partir das entrevistas, foi possível traçar quais expectativas os usuÁrios tinham em relaÇÃo ao funcionamento de uma aplicação de venda de ingressos bem como compreender a realidade que eles estÃo inseridos atualmente. A partir da identificação dos pontos anteriores, construiu-se o Quadro 2, que agrupa essas informaÇÕes juntamente com uma explicitação do Gap de expectativas encontrados em cada uma dessas etapas:

<div align="center">

<sub>Quadro 2 - Expectativas e frustrações dos entrevistados no processo de compra de ingressos</sub>

| Expectativa | Realidade Encontrada | Gap Identificado |
|------------|---------------------|-----------------|
| Fila de no máximo 3 min | Filas de 10-30 min | Necessidade de feedback constante |
| Processo linear claro | Confusão em múltiplas etapas | Simplificar jornada |
| Reserva garantida | Perda do ingresso no checkout | Implementar trava temporal |
| Mobile responsivo | Sites que travam no celular | Priorizar mobile-first |

<sup>Fonte: Material produzido pelos autores (2025)</sup>

</div>

### 2.4 Hipóteses Levantadas

A partir das informações obtidas nas entrevistas, foram formuladas as seguintes hipóteses:

1. **H1:** Usuários toleram filas virtuais de até 3 minutos se houver feedback visual constante;
2. **H2:** Grande parte dos abandonos ocorrem na etapa de pagamento devido a timeout;
4. **H4:** Usuários que já perderam ingresso no carrinho têm mais propensão a usar múltiplos dispositivos;
5. **H5:** Feedback de posição na fila reduz abandono;

## 3. Pesquisa Quantitativa

### 3.1 Metodologia

#### Instrumento
Foi desenvolvido um questionário online via Google Forms com 13 questões, combinando:
- 10 perguntas objetivas (Escala Likert e múltipla escolha);
- 2 perguntas dissertativas para coleta de dados qualitativos
- 1 pergunta de validação (NPS)

#### Estratégia de Amostragem
- **Técnica:** Snowball sampling (bola de neve)
- **Período de coleta:** 7 dias
- **Canais de distribuição:** WhatsApp, LinkedIn, Instagram
- **Incentivo:** Compartilhamento dos resultados com respondentes

### 3.2 Resultados

#### Dados Demográficos

Agrupou-se as informações sobre faixa de idade dos respondentes no gráfico presente na Figura 1:

<div align="center">
<sub>Figura 1 - Distribuição de idades entre os respondentes</sub>

![Gráfico - Distribuição por Faixa Etária](../assets/entendimento-usuario/grafico-distribuicao-idade.png)

<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>


#### Frequência de Compra

A frequência de compra de ingresso dos respondentes foi agrupada a seguir, na Figura 2:

<div align="center">
<sub>Figura 2 - Distribuição na frequência de compras</sub>

![Gráfico - Frequência de Compra de Ingressos](../assets/entendimento-usuario/grafico-frequencia-compra.png)

<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>


### 3.3 Principais Descobertas

#### 3.3.1. Dispositivos Utilizados

A pesquisa foi significativa ao revelar que grande parte dos usuários tende a usar aparelhos mobile durante a compra de ingressos, o que permite direcionar nosso desenvolvimento para esse meio. Informações completas da distribuição do uso de aparelhos pode ser encontrada na Figura 3:

<div align="center">
<sub>Figura 3 - Dispositivos mais utilizado pelos respondentes</sub>

![Gráfico - Dispositivos Preferidos para Compra](../assets/entendimento-usuario/grafico-dispositivos.png)

<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>

#### 3.3.2. Taxa de Abandono por Problemas Técnicos

A seguir, na Figura 4, estão disponíveis informações sobre desistência e abandono de compra. Nesse contexto, observa-se que mais de 70% dos usuários ja desistiram de uma compra, com 42% do total já tendo desistido múltiplas vezes.

<div align="center">
<sub>Figura 4 - Distribuição de idades entre os respondentes</sub>

![Gráfico - Taxa de Abandono](../assets/entendimento-usuario/grafico-taxa-abandono.png)

<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>


#### 3.3.3. Experiência com Filas Virtuais

A Figura 5 traz o tempo médio que os usuários passaram em filas de espera dentro de sistemas de vendas de ingressos.

<div align="center">
<sub>Figura 5 - Distribuição de tempo em fila de espera pelos usuários</sub>

![Gráfico - Tempo em Fila Virtual](../assets/entendimento-usuario/grafico-tempo-fila.png)

<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>

#### 3.3.4. Tolerância Aceitável de Espera**

Por sua vez, a Figura 6 traz a tolerância de tempo que usuários estão dispostos a despender em filas de espera dentro de sistemas de vendas de ingressos. Essa etapa foi significativa ao revelar que 78% dos usuários consideram aceitável esperar até 5 minutos em filas de espera para compra de ingressos.

<div align="center">
<sub>Figura 6 - Distribuição de idades entre os respondentes</sub>

![Gráfico - Tolerância de Espera](../assets/entendimento-usuario/grafico-tolerancia-espera.png)

<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>

#### 3.3.5. Importância do Feedback (Escala 1-5)

Na Figura a seguir está registrada a distribuição de respostas que os usuários deram em relação a importância de feedbacks enquanto aguardam em uma fila de espera para a compra de ingressos. É interessante perceber a concentração de respostas de usuários que deram alto grau de relevância para feedbacks.

<div align="center">
<sub>Figura 7 - Nível de importância de feedbacks durante a fila de espera</sub>

![Gráfico - Importância do Feedback](../assets/entendimento-usuario/grafico-importancia-feedback.png)

<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>

#### 3.3.6. Principais Problemas Enfrentados

Por fim, a Figura 8 agrupa os principais problemas relatados pelos respondentes no processo de compra de ingressos:

<div align="center">
<sub>Figura 8 - Principais problemas enfrentados na compra de ingressos</sub>

![Gráfico - Principais Problemas](../assets/entendimento-usuario/grafico-principais-problemas.png)

<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>

### 3.4 Análise das Respostas Abertas

#### 3.4.1. "O que mais te frustra na compra de ingressos online?"

A partir das respostas dadas nas questões discursivas, foram agrupados os eixos temáticos das queixas, juntamente com citações representativas dessas questões:

<div align="center">
<sub>Quadro 3 - Maiores frustrações dos usuários no processo de compra de ingressos</sub>

| Tema | Frequência | Citações Representativas |
|------|-----------|-------------------------|
| **Ansiedade da espera** | 31% | *"Não saber se vou conseguir mesmo estando na fila"* |
| **Perda após espera** | 27% | *"Esperar 20 min pra dar erro no final"* |
| **Falta de transparência** | 23% | *"Não mostrar quantos ingressos restam"* |
| **Competição desleal** | 19% | *"Bots comprando tudo em segundos"* |

<sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>

#### 3.4.2. "Como seria a plataforma ideal de venda de ingressos?"

A partir da pergunta apresentada como título desta subseção, selecionaram-se as seguintes sugestões:

1. **Reserva garantida** ao entrar no checkout
2. **Fila com posição clara** e tempo estimado
3. **App mobile otimizado**
4. **Múltiplas formas de pagamento** incluindo Pi
5. **Sistema anti-bot** transparente

## 4. Insights Finais e Recomendações

### 4.1 Personas Identificadas

#### **Persona 1: "O Preparado"**
- 25-35 anos, heavy user
- Usa múltiplos dispositivos
- Tolera filas mas exige transparência
- **Necessidade:** Eficiência e garantias

#### **Persona 2: "O Ansioso"**
- 18-25 anos, compra para grupos
- Mobile-first
- Baixa tolerância a espera
- **Necessidade:** Feedback constante e processo rápido

#### **Persona 3: "O Casual"**
- 35+ anos, compra ocasional
- Prefere desktop
- Alta exigência de simplicidade
- **Necessidade:** Interface intuitiva e suporte claro

### 4.2 Requisitos Críticos Identificados

Com base na triangulação dos dados quali-quantitativos:

#### **Performance**
- Tempo de resposta < 2s em condições normais
- Suportar 100.000 usuários simultâneos
- Fila virtual com entrada em até 3 minutos

#### **UX/UI**
- Indicador de posição na fila em tempo real
- Barra de progresso para cada etapa
- Timer visível para reserva do ingresso
- Mobile-first mas com paridade desktop

#### **Funcionalidades**
- Reserva temporária de 10 minutos
- Múltiplos métodos de pagamento (incluindo Pix)
- Sistema de notificações (SMS/Push/Email)
- Recuperação de sessão em caso de queda

### 4.3 Métricas de Sucesso Propostas

| Métrica | Baseline Atual | Meta | Justificativa |
|---------|---------------|------|--------------|
| Taxa de Conversão | 35% | 65% | Reduzir abandono técnico |
| Tempo Médio na Fila | 15 min | 3 min | Expectativa dos usuários |
| Taxa de Abandono | 73% | 30% | Melhor feedback e estabilidade |
| NPS | 25 | 60 | Satisfação geral |
| Uptime em Picos | 92% | 99.9% | Confiabilidade crítica |

### 4.4 Conclusão

A pesquisa revelou que **a ansiedade e incerteza são os maiores pain points dos usuários**, mais do que o tempo de espera em si. A solução deve focar em:

1. **Transparência radical:** Mostrar tudo que está acontecendo
2. **Garantias progressivas:** Cada etapa vencida é uma conquista mantida
3. **Resiliência técnica:** Falhas não podem resultar em perda de progresso
4. **Design empático:** Reconhecer e aliviar a ansiedade do usuário

O sucesso da nova plataforma PulseStage dependerá não apenas da robustez técnica, mas principalmente da capacidade de transmitir confiança e controle ao usuário durante momentos de alta pressão.

---

## Anexos

### Anexo A - Roteiro de Entrevista Qualitativa
https://docs.google.com/document/d/1KIddRATYC4THtxH-1KWoXCYoKd5QRdoZQBvOgdzTTzg/edit?usp=sharing

### Anexo B - Questionário Quantitativo Aplicado
https://forms.gle/gHXzPhkrbNEnvsy3A

### Anexo C - Dados Brutos
https://docs.google.com/spreadsheets/d/1KDPryuZ603KzCBTNXB353yfqAHlv9mZSgKIz6IcuVkY/edit?usp=sharing
