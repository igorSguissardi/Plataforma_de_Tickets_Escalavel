# Arquitetura Inicial

&nbsp;&nbsp;&nbsp;Como parte do entendimento do negócio do produto, foram modelados os fluxos de processo atual (AS-IS) e proposto (TO-BE), utilizando notação BPMN e diagramas de atividades. Os diagramas foram elaborados no Visual Paradigm Online ([link](https://online.visual-paradigm.com/pt/)). O objetivo é detalhar as interações entre os principais atores envolvidos na venda de ingressos e gestão de eventos, evidenciando as melhorias trazidas pela nova arquitetura baseada em microsserviços e AWS.

## Atores Principais
&nbsp;&nbsp;&nbsp;O processo envolve dois grandes grupos de atores:
- **Organizador:** Responsável por cadastrar e gerenciar eventos, acompanhar vendas e interagir com o sistema para criar experiências de alta demanda.
- **Participante:** Usuário final que navega pelos eventos, entra em filas virtuais, realiza compras e recebe seus ingressos.

## 1. Fluxo de Negócio Atual (AS-IS)

&nbsp;&nbsp;&nbsp;O fluxo atual é suportado por uma plataforma monolítica, com baixa escalabilidade e instabilidades em momentos de alta demanda. As principais etapas são:

1. **Acesso ao Sistema:** Usuário acessa a plataforma legada.
2. **Cadastro de Organizador:** Realizado dentro do sistema monolítico, sujeito a lentidão.
3. **Criação de Evento:** Organizador cadastra evento, operação lenta e sujeita a erros.
4. **Visualização de Evento:** Organizador visualiza evento criado.
5. **Navegação de Eventos:** Participante navega e entra em fila de espera.
6. **Compra de Ingressos:** Participante realiza compra, checkout pode falhar ou ser lento.
7. **Pagamento e Confirmação:** Pagamento processado pelo sistema legado, ingresso enviado por e-mail.
8. **Retorno à Home:** Participante retorna à tela inicial.

**Principais Problemas:**
- Baixa escalabilidade e lentidão em lançamentos de alta demanda.
- Dificuldade de manutenção e evolução.
- Falta de monitoramento em tempo real.
- Processos manuais e suscetíveis a erros.

---

## 2. Fluxo de Negócio Proposto (TO-BE)

&nbsp;&nbsp;&nbsp;A nova plataforma Pulse Stage automatiza e moderniza o fluxo de eventos e vendas, garantindo eficiência, escalabilidade e confiabilidade. O sistema é baseado em microsserviços, Kubernetes, Docker e AWS (EC2, SQS, Lambda, RDS, DynamoDB, ElastiCache).

### Visão Geral do Processo
- **Organizador:** Cadastra eventos, acompanha vendas em tempo real, recebe notificações automáticas e gerencia filas virtuais.
- **Participante:** Navega por eventos, entra em filas virtuais, realiza compra rápida e segura, recebe ingresso digital instantaneamente.

&nbsp;&nbsp;&nbsp;Abaixo estão os diagramas de atividades que ilustram os fluxos do organizador e do participante na nova plataforma. Os diagramas foram criados no Visual Paradigm Online:

<br>

<div align="center">
<img src="../artefatos/assets/arquitetura-inicial/atividade-organizador.png" alt="Fluxo do Organizador" width="100%">
<sub>Figura 1 - Diagrama de Atividades do Organizador</sub>
</div>

<br>

&nbsp;&nbsp;&nbsp;Texto explicativo: O diagrama acima detalha as etapas do organizador, desde o cadastro do evento até o acompanhamento das vendas e gestão de filas virtuais, evidenciando automações e notificações em tempo real.

<br>

<div align="center">
<img src="../artefatos/assets/arquitetura-inicial/atividade-user.png" alt="Fluxo do Participante" width="100%">
<sub>Figura 2 - Diagrama de Atividades do Participante</sub>
</div>

<br>

&nbsp;&nbsp;&nbsp;Texto explicativo: O diagrama acima mostra o fluxo do participante, incluindo navegação por eventos, entrada em filas virtuais, compra rápida e recebimento instantâneo do ingresso digital, destacando a experiência aprimorada.

---

### Benefícios do Novo Fluxo
- **Escalabilidade:** Microsserviços e filas garantem performance em alta demanda.
- **Automação:** Checkout, envio de ingressos e validação são automáticos.
- **Monitoramento:** Filas (SQS) e cache (Redis) garantem rastreabilidade e performance.
- **Centralização de Dados:** Bancos Postgres e DynamoDB armazenam todas as informações.
- **Confiabilidade:** Redução de falhas e aumento de disponibilidade.
- **Experiência do Usuário:** Fluxo rápido, confiável e transparente, eliminando travamentos do sistema legado.

---

## 3. Diagrama de Implantação

O diagrama de implantação detalha a arquitetura de microsserviços e componentes AWS utilizados na plataforma Pulse Stage. Para visualizar o diagrama completo, acesse o link abaixo:

- [Diagrama de Implantação no Visual Paradigm Online](https://online.visual-paradigm.com/pt/)

---

O novo Pulse Stage entrega valor ao organizador e ao participante ao automatizar processos, garantir conformidade e proporcionar uma experiência moderna e eficiente, alinhada às melhores práticas de arquitetura de sistemas.

