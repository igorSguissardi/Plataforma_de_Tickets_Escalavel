## 2.6 Matriz de Risco do Projeto

&nbsp;&nbsp;&nbsp;&nbsp;A Matriz de Risco é uma ferramenta usada no processo de desenvolvimento de projetos que facilita a identificação, análise e priorização de riscos que podem impactar os resultados esperados ([PMI, 2017](https://www.pmi.org/pmbok-guide-standards/foundational/pmbok)). No contexto do projeto, essa metodologia tem como objetivo antecipar possíveis obstáculos, propondo estratégias que minimizem os impactos negativos e, ao mesmo tempo, explorem oportunidades que possam agregar valor ao projeto.
&nbsp;&nbsp;&nbsp;&nbsp;Nesse contexto, visando maximizar a chance de sucesso do projeto, elaborou-se a matriz de risco-oportunidade presente na Figura X. Ela correlaciona a probabilidade de um evento ocorrer com o impacto que ele pode causar, classificando visualmente a criticidade de cada item.

&nbsp;&nbsp;&nbsp;&nbsp;Para detalhar os itens apresentados na figura, os Quadros 1 e 2 funcionam como uma legenda detalhada. O Quadro 1 descreve as ameaças, sua análise e os planos de contenção, enquanto o Quadro 2 descreve as oportunidades, seus benefícios esperados e as ações propostas para seu aproveitamento.

<br>
<div align="center">
    <sub>Figura X - Matriz de Risco do projeto</sub>
    <br>
    <img src="./assets/negocios/matriz_risco.png" width="100%" alt="Matriz de Risco do projeto">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

### Quadro 1 - Matriz de risco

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

### Quadro 2 - Matriz de oportunidades 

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