# Entendimento do Usuário - PulseStage

## 1. Introdução e Objetivos da Pesquisa

### Contexto do Projeto
O PulseStage é uma plataforma de venda de ingressos que enfrenta desafios críticos de escalabilidade durante picos de acesso, especialmente na abertura de vendas para eventos de alta demanda. Com perdas que podem ultrapassar R$ 2 milhões por evento devido a falhas técnicas, torna-se essencial compreender profundamente a experiência do usuário em situações de pressão.

### Objetivos da Pesquisa
Esta pesquisa teve como objetivo principal **mapear o comportamento, expectativas e frustrações dos usuários** em plataformas digitais de venda de ingressos, com foco específico em:

- **Situações de alta demanda:** Como usuários reagem a filas virtuais, lentidão e travamentos
- **Pontos de abandono:** Identificar em que momentos os usuários desistem da compra
- **Expectativas de tempo:** Compreender tolerância a espera e necessidade de feedback
- **Preferências de dispositivo:** Entender padrões de uso mobile vs desktop
- **Dores principais:** Mapear as frustrações mais críticas que impactam a experiência

### Justificativa
A compreensão profunda do usuário é fundamental para:
- Priorizar funcionalidades que realmente importam em momentos críticos
- Dimensionar corretamente a arquitetura para suportar comportamentos reais
- Criar interfaces que reduzam ansiedade e abandono durante a compra
- Estabelecer SLAs realistas baseados em expectativas dos usuários

## 2. Pesquisa Qualitativa

DOCS QUALITATIVA - FALTA PREENCHER

## 3. Pesquisa Quantitativa

### 3.1 Metodologia

#### Instrumento
Foi desenvolvido um questionário online via Google Forms com 13 questões, combinando:
- 10 perguntas fechadas (escala Likert, múltipla escolha)
- 2 perguntas abertas para insights qualitativos
- 1 pergunta de validação (NPS)

#### Estratégia de Amostragem
- **Técnica:** Snowball sampling (bola de neve)
- **Período de coleta:** 7 dias
- **Canais de distribuição:** WhatsApp, LinkedIn, Instagram
- **Incentivo:** Compartilhamento dos resultados com respondentes

### 3.2 Resultados

#### Dados Demográficos

![Gráfico - Distribuição por Faixa Etária](../assets/entendimento-usuario/grafico-distribuicao-idade.png)

#### Frequência de Compra

![Gráfico - Frequência de Compra de Ingressos](../assets/entendimento-usuario/grafico-frequencia-compra.png)

### 3.3 Principais Descobertas

#### **1. Dispositivos Utilizados**

![Gráfico - Dispositivos Preferidos para Compra](../assets/entendimento-usuario/grafico-dispositivos.png)

**Insight:** Mobile-first é essencial, mas desktop ainda relevante para compras complexas

#### **2. Taxa de Abandono por Problemas Técnicos**

![Gráfico - Taxa de Abandono](../assets/entendimento-usuario/grafico-taxa-abandono.png)

- **73%** já desistiram de uma compra por lentidão/erro
- Desses, **42%** desistiram múltiplas vezes

#### **3. Experiência com Filas Virtuais**

![Gráfico - Tempo em Fila Virtual](../assets/entendimento-usuario/grafico-tempo-fila.png)

| Tempo de Espera | % de Usuários |
|----------------|--------------|
| < 2 minutos | 8% |
| 2-5 minutos | 15% |
| 5-10 minutos | 31% |
| 10-30 minutos | 34% |
| > 30 minutos | 12% |

#### **4. Tolerância Aceitável de Espera**

![Gráfico - Tolerância de Espera](../assets/entendimento-usuario/grafico-tolerancia-espera.png)

**Descoberta crítica:** 78% dos usuários consideram aceitável esperar no máximo 5 minutos

#### **5. Importância do Feedback (Escala 1-5)**

![Gráfico - Importância do Feedback](../assets/entendimento-usuario/grafico-importancia-feedback.png)

- **Média:** 4.6/5.0
- **88%** marcaram 4 ou 5 (muito importante)

#### **6. Principais Problemas Enfrentados**

![Gráfico - Principais Problemas](../assets/entendimento-usuario/grafico-principais-problemas.png)

### 3.4 Análise das Respostas Abertas

#### **"O que mais te frustra na compra de ingressos online?"**

Análise por categorização temática:

| Tema | Frequência | Citações Representativas |
|------|-----------|-------------------------|
| **Ansiedade da espera** | 31% | *"Não saber se vou conseguir mesmo estando na fila"* |
| **Perda após espera** | 27% | *"Esperar 20 min pra dar erro no final"* |
| **Falta de transparência** | 23% | *"Não mostrar quantos ingressos restam"* |
| **Competição desleal** | 19% | *"Bots comprando tudo em segundos"* |

#### **"Como seria a plataforma ideal de venda de ingressos?"**

Principais sugestões agregadas:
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
- ✅ Tempo de resposta < 2s em condições normais
- ✅ Suportar 100.000 usuários simultâneos
- ✅ Fila virtual com entrada em até 3 minutos

#### **UX/UI**
- ✅ Indicador de posição na fila em tempo real
- ✅ Barra de progresso para cada etapa
- ✅ Timer visível para reserva do ingresso
- ✅ Mobile-first mas com paridade desktop

#### **Funcionalidades**
- ✅ Reserva temporária de 10 minutos
- ✅ Múltiplos métodos de pagamento (incluindo Pix)
- ✅ Sistema de notificações (SMS/Push/Email)
- ✅ Recuperação de sessão em caso de queda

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
