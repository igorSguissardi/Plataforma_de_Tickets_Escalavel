# Entendimento de Negócio

## 1. Matriz de avaliação de valor do Oceano Azul 

A estratégia Oceano Azul (Blue Ocean Strategy) é uma abordagem para criar novos mercados (o “oceano azul”) onde a competição é irrelevante, em vez de disputar mercados existentes e cheios de concorrentes (o “oceano vermelho”). Em vez de competir só por preço ou recursos, propõe-se a mudar os parâmetros do jogo: elimina-se fatores que não agregam valor, reduz-se outros, eleva os que importam e são criado novos elementos, o que resulta no quadro quadro ERRC (Eliminate-Reduce-Raise-Create). O objetivo dessa técnica é descobrir uma proposta de valor única e economicamente viável.

## 1.1 Resumo executivo

A PulseStage precisa transformar o seu produto legado que falha em picos de acesso em uma plataforma de bilheteria robusta, escalável e segura para eventos que tenham de 10k à 100k acessos simultâneos. A proposta de Oceano Azul aqui é mover a competição para um espaço onde a PulseStage seja percebida como a solução “de confiança para grandes eventos”, ao oferecer alta disponibilidade comprovada sob picos, antifraude dinâmico e modelo de receita transparente para organizadores e compradores.

## 1.2. Contexto do problema

A seguir, tem-se um resumo do problema que a PulseStage busca sanar:

- Sintoma: quedas, lentidão e perda de receita na abertura de vendas (picos).
- Causa técnica principal: arquitetura monolítica e infraestrutura sem escalabilidade horizontal, falta de estratégias de cache, controle de concorrência e práticas de resiliência.
- Risco de negócio: perda de confiança dos organizadores, risco reputacional e exposição a fraudes e ataques.
- Oportunidade: poucos players nacionais entregam confiança técnica demonstrada para picos na faixa de 10k—100k. Sendo assim, há espaço para diferenciar por confiabilidade técnica.

## 1.3. Contexto competitivo 

* **Ticketmaster:** grande player global; histórico de taxas e controvérsias relacionadas a tarifas, revenda e problemas em lançamentos massivos (mercado com reclamações públicas). Fonte: páginas de ajuda/explicação de taxas e reportagens sobre comportamento do mercado. ([help.ticketmaster.com][1.1], [The Week][1.2])
* **Sympla:** player líder no Brasil para diversos tipos de eventos; modelo de cobrança público (taxas por ingresso e taxas de processamento). Se preocupa com UX do organizador e integrações locais. ([ajuda.sympla.com.br][1.3], [produtores.sympla.com.br][1.4])

Esses players competem em preço, alcance e features; No contexto do Oceano azul, a estratégia não é “bater” apenas por preço, mas criar uma proposta de valor distinta (garantia de disponibilidade e antifraude).

# 1.4. Strategy Canvas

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


# 4 — Six Paths (onde buscar a inovação)

1. **Indústrias alternativas** — parcerias com operadores de transporte, apps de mobilidade e estacionamento (combos ingresso+transporte).
2. **Grupos estratégicos** — em vez de focar em milhares de pequenos promotores, mirar promotores de grande escala (10k–100k) que valorizam SLA e suporte.
3. **Cadeia de compradores** — transferir custo via pacotes B2B (assinatura) para organizadores, reduzindo a taxa direta paga pelo comprador.
4. **Produtos complementares** — integrar marketplace in-event (food, estacionamento, merchandising) e validar por QR no acesso.
5. **Apelo funcional-emocional** — oferecer garantia contra fraude e “entrada sem estresse” (apelo emocional de segurança).
6. **Tendências / tempo** — digitalização pós-pandemia, demanda por experiências sem fricção e maior preocupação regulatória (LGPD).

# 5 — ERRC (Eliminate / Reduce / Raise / Create)

| Eliminar                                            | Reduzir                                     | Elevar                               | Criar                                                |
| --------------------------------------------------- | ------------------------------------------- | ------------------------------------ | ---------------------------------------------------- |
| Retirada física de ingressos                        | Taxa percebida ao comprador                 | Confiabilidade em picos              | Fila virtual dinâmica + prioridades                  |
| Dependência de fixes/patches emergenciais no legado | Tempo de onboarding técnico (via templates) | Suporte técnico ao organizador (SLA) | Antifraude com QR dinâmico e validação em tempo real |
| Fragmentação de dados entre plataformas             | Latência durante pico                       | Transparência de taxas               | Pacote B2B (assinatura) + marketplace integrado      |

[1]: https://help.ticketmaster.com/hc/en-us/articles/9663528775313-How-are-ticket-prices-and-fees-determined?utm_source=chatgpt.com "How are ticket prices and fees determined? - Ticketmaster Help"
[2]: https://theweek.com/culture-life/music/why-concert-tickets-cost-so-much?utm_source=chatgpt.com "Why concert tickets cost so much"
[3]: https://ajuda.sympla.com.br/hc/pt-br/articles/204767415-Qual-o-custo-para-utilizar-a-Sympla?utm_source=chatgpt.com "Qual o custo para utilizar a Sympla?"
[4]: https://produtores.sympla.com.br/quanto-custa/?utm_source=chatgpt.com "Taxa Sympla - Quanto Custa"
[5]: https://itnext.io/scaling-to-1-million-ticket-reservations-part-1-dataflow-architecture-c6d0c792244a?utm_source=chatgpt.com "Scaling to 1 Million Ticket Reservations: Part 1. Dataflow Architecture"
[6]: https://mohasoftware.com/blog/scalable-ticket-booking-system-architecture-key-strategies?utm_source=chatgpt.com "Scalable Ticket Booking System Architecture: Key Strategies"
[7]: https://itnext.io/scaling-to-1-million-ticket-reservations-part-2-data-driven-optimizations-228c6a52e00a?utm_source=chatgpt.com "Scaling to 1 Million Ticket Reservations: Part 2. Data-Driven ..."
[8]: https://gs935688.medium.com/building-a-scalable-real-time-ticket-queue-system-ef3767bad29d?utm_source=chatgpt.com "Building a Scalable Real-Time Ticket Queue System"
[9]: https://usercentrics.com/knowledge-hub/brazil-lgpd-general-data-protection-law-overview/?utm_source=chatgpt.com "LGPD: An Overview of Brazil's General Data Protection Law"
[10]: https://www.ibanet.org/Brazil-National-Data-Protection-authority-guide?utm_source=chatgpt.com "Brazilian National Data Protection Authority's guide on the role of the ..."
[11]: https://iapp.org/news/a/an-overview-of-brazils-lgpd?utm_source=chatgpt.com "An overview of Brazil's LGPD - IAPP"
[12]: https://termly.io/resources/articles/brazils-general-data-protection-law/?utm_source=chatgpt.com "Brazil's General Data Protection Law (LGPD) Explained - Termly"


## 3. Canvas de Proposta de Valor

<div align="center">
  <sub>Figura x – Value Proposition Canvas</sub>

  <img src="assets/entendimento_negocio/Value Proposition Canvas.png" alt="Value Proposition Canvas" border="0">

  <sup>Fonte: Material produzido pelos autores (2025).</sup>
</div>

## 5. Impactos do Projeto na perspectiva dos ODS

Esta seção tem como objetivo analisar o impacto do projeto desenvolvido na perspectiva dos Objetivos de Desenvolvimento Sustentável (ODS). Os ODS são um conjunto de 17 objetivos formulados pela Organização das Nações Unidas (ONU) como parte da Agenda 2030 para orientar ações com o propósito de erradicar a pobreza, preservar o meio ambiente e trazer mais igualdade para a sociedade [[1]](#referências). Nesse sentido, analisa-se como projetos de computação em nuvem estão relacionado à esses objetivos, contribuindo ou se opondo a eles.

## 5.1. Perspectiva ambiental

No contexto da computação em nuvem os data centers, centros de processamento de dados, são responsáveis por grande parte do impacto ambiental no campo. Essas instalações exigem grandes quantidades de energia para funcionar e refrigerar servidores, além de grandes volumes de água e uso de materiais (como metais extraídos por mineração) na para sua construção e manutenção. Nesse contexto, segundo a Agência Internacional de Energia [[2]](#referências), estima-se que, em 2024, o consumo elétrico dos data centers globais alcançou cerca de 415 TWh (consumo até 50 vezes maior que prédios comerciais convencionais [[3]](#referências)), aproximadamente 1,5% do total mundial, com expectativa de chegar à 945 TWh em 2030. 

Ademais, o uso de água por esses centros é igualmente elevado. Em 2023, o consumo total de água por data centers foi de quase 600 bilhões de litros de água em toda o seu ciclo de vida (fabricação de componentes, montagem, manutenção etc.), enquanto estima-se que até 2030 os data centers poderão consumir até 1200 bilhões de litros de água por ano [[2]](#referências). Segundo o UNDP LAC, um data center de pequeno porte pode usar até 25,5 milhões de litros de água por ano só para resfriamento, volume equivalente ao consumo anual de cerca de 300 mil pessoas [[3]](#referências).

Por outro lado, alguns trabalhos sugerem que a migração para a nuvem pode reduzir a pegada de carbono corporativa. Nesse sentido, a pesquisa da AWS em [[4]](#referências) mostrou que trocar data centers próprios por serviços em nuvem público pode cortar em até 88% a emissão de carbono das operações de TI de uma empresa. Tal estudo é relevante ao trazer a perspectiva de uso eficiente de recursos computacionais como uma maneira de redução dos impactos no meio ambiente causados por essas e outras tecnologias. Sendo assim, o uso eficiente da nuvem, especialmente se combinado com fonte renovável, tenderia a diminuir emissões por unidade de processamento. Entretanto, tal abordagem não elimina os impactos gerais: o aumento da computação exige cada vez mais energia e água, mesmo em nuvem.

## 5.2. Perspectiva social

Além dos impactos ambientais, data centers provocam consequências sociais decorrente das fortes alterações que trazem no contexto em que estão inseridos. Em geral, essas estruturas geram poucos empregos locais qualificados, mas consomem recursos públicos. Em lugares que o acesso à água ou energia são restritos, data centers competem diretamente por esses recursos com os moradores locais. Para além disso, [[4]](#referências) destaca os impactos à nível de indivíduo que são causados por data centers, como o aumento da poluição sonora, que pode resultar em transtornos como insônia, ansiedade e elevação na pressão arterial e níveis de cortisol (hormônio associado ao estresse). 

Quando analisamos outros pontos do ciclo de vida dos data centers, não se pode ignorar o seu processo de conclusão, no qual, são necessários diversos materiais que, muitas vezes, são extraídos em "condições extenuantes", e a fabricação dos componentes que compõe esses centros, que grande parte das vezes ocorrem em regiões do sul global, como em Taiwan, onde a mão de obra é barata e a legislação trabalhista insuficiente para garantir proteções legais aos trabalhadores [[4]](#referências).

## 5.3. Cenário brasileiro

Quando lançamos olhar sobre o Brasil, percebe-se que este emergiu como hub regional da computação em nuvem, concentrando aproximadamente 37% dos data centers da América Latina, incluindo os dois únicos “hyperscalers” (grandes centros de IA). Tal situação impõe pressão sobre recursos locais, trazendo a necessidade de regulação de tais ações em território nacional. Nesse cenário, a legislação brasileira condiciona a instalação a normas de eficiência (ISO 50001 via ANEEL) e gestão de resíduos eletrônicos para a construção e gestão de data centers a fim de reduzir os impactos seus impactos ambientais e sociais [[3]](#referências). Organizações como a Microsoft relatam em esforços para mitigar impactos no Brasil, usando em seus data centers em SP e RJ resfriamento a ar externo abaixo de 29,4 °C, e sistemas evaporativos de alta eficiência, buscando, assim, consumir apenas uma fração da água de métodos convencionais [[5]](#referências). Ainda no plano nacional, instituições e empresas privadas têm adotado certificações (ex.: LEED) e investimentos em energia renovável para que futuras expansões cumpram metas ambientais [[3]](#referências).

## 5.4. ODS e Sustentabilidade

O uso intensivo de energia elétrica, ligado ainda à emissão de gases de efeito estufa para sua produção, juntamente com os impactos sociais trazidos por sistemas de computação em nuvem no forçam a lançar um olhar crítico sobre o alinhamento dessas tecnologias no contexto da Agenda 2030 e os Objetivos de Desenvolvimento Sustentável. 

Nesse contexto, em primeira análise, é possível traçar a relação do tema com o ODS 7, Energia limpa e acessível, e 13, Ação contra a mudança global do clima. Quando tratamos desses dois objetivos, data centers de computação em nuvem se apresentam como forças opostas à sua realização devido à grande quantidade de energia elétrica consumida e sua pegada de carbono intensa (devido aos principais meios empregados na produção da energia que abastece esses centros [[2]](#referências)). Por sua vez, o alto consumo de água para resfriamento se relaciona aos ODS 6, Água potável e saneamento, e 11, Cidades e comunidades sustentáveis, demandando políticas de gerenciamento hídrico para que esse recurso possa ser utilizado de forma sustentável e sem afetar negativamente comunidades locais, conforme indicado na seção [5.2.](#referências). Iniciativas de “_green data center_” são apontadas como críticas para reduzir a pegada de carbono e alcançar metas climáticas globais [[6]](#referências). 

Ademais, quando analisamos outras etapas do ciclo de vida dos data centers, as etapas de produção e descarte de equipamentos desses centros estão fortemente ligadas ao ODS 12, Consumo e produção responsáveis. Os componentes eletrônicos usados para sua fabricação, desde sua extração, precisam ocorrer seguindo padrões regulatórios para conter os impactos ambientais associados (como no momento da mineração de metais e processo industrial para fabricação), bem como o impacto também social que o seu descarte gera. Ainda no contexto social, e levando em consideração os pontos apresentados anteriormente, nota-se que a necessidade de infraestrutura digital toca o ODS 9 (Indústria, inovação e infraestrutura) e 10 (Redução das desigualdades) no âmbito de desenvolvimento e democratização do acesso à novas tecnologias para as áreas que possuem data centers. Ainda nesse cenário, mais uma vez, observa-se como central nesse processo a criação de data centers capazes sustentáveis e com impactos menores sobre o meio ambiente, a fim de maximizar os impactos positivos controlando os seus danos ao meio ambiente e à sociedade.

## 5.5. Conclusão

### Conclusão

A análise apresentada evidencia que a expansão da computação em nuvem traz impactos ambíguos para o avanço da Agenda 2030: por um lado, oferece ganhos potenciais em eficiência e democratização de acesso a serviços digitais; por outro, impõe pressões significativas sobre recursos naturais (energia e água) e gera consequências sociais ao longo de seu ciclo de vida. Em termos dos ODS, o setor tensiona especialmente os objetivos relacionados à energia (ODS 7), clima (ODS 13), água (ODS 6) e consumo responsável (ODS 12), ao mesmo tempo em que pode contribuir para infraestrutura e redução de desigualdades (ODS 9 e ODS 10) se governado de forma consciente.

Diante disso, observa-se, como apresentado pelos trabalhos relacionados, que maximizar os benefícios da nuvem sem comprometer os ODS exige uma abordagem integrada, como a adoção de práticas de eficiência energética e de refrigeração, migração para matrizes renováveis, implantação de gestão hídrica responsável, promoção de economia circular para equipamentos e estabelecimento de mecanismos de governança e transparência que incluam indicadores ambientais e sociais. No contexto brasileiro, onde há concentração regional de data centers, essas medidas devem ser complementadas por políticas públicas e regulações que protejam recursos locais e garantam participação e benefício às comunidades impactadas [[3]](#referências).

Por fim, evidencia-se a necessidade que projetos e decisões de investimento incorporem avaliações de ciclo de vida e critérios de alinhamento com os ODS desde sua concepção, buscando privilegiar parcerias entre setor privado, sociedade civil e poder público para monitoramento contínuo e adaptação de práticas. As ações anteriores visam, nesse sentido, aproveitar o potencial transformador da computação em nuvem reduzindo seus riscos ambientais e sociais, orientando a expansão tecnológica para caminhos sustentáveis.

## Referências
1. ONU. Objetivos de Desenvolvimento Sustentável | As Nações Unidas no Brasil. Disponível em: <https://brasil.un.org/pt-br/sdgs>.

2. INTERNATIONAL ENERGY AGENCY. Energy and AI. Paris: IEA, abril de 2025. Disponível em: https://iea.blob.core.windows.net/assets/dd7c2387-2f60-4b60-8c5f-6563b6aa1e4c/EnergyandAI.pdf. Acesso em: 11 ago. 2025

3. Data in the Clouds, Centers on the Ground: The Role of Data Centers in LAC’s Digital Future. Disponível em: <https://www.undp.org/latin-america/blog/data-clouds-centers-ground-role-data-centers-lacs-digital-future>.

4. MONSERRATE, S. G. The Cloud Is Material: On the Environmental Impacts of Computation and Data Storage. MIT Case Studies in Social and Ethical Responsibilities of Computing, n. Winter 2022, 27 jan. 2022. Disponível em: <https://mit-serc.pubpub.org/pub/the-cloud-is-material/release/2>. Acesso em 12 ago. 2025.

5. MICROSOFT BRASIL. Resumo de sustentabilidade e impacto social. Dez. 2020. Disponível em: <https://msftstories.thesourcemediaassets.com/sites/42/2021/10/MSFT-Sustainability-Summary-2020-Translation_v2.pdf>. Acesso em: 12 ago. 2025.

6. McDonald, Rosie; Ballan, Sara. Green Data Centers : Towards a Sustainable Digital Transformation - A Practitioner’s Guide (English). Washington, D.C. : World Bank Group. Disponível em <http://documents.worldbank.org/curated/en/099112923171023760>. Acesso em 12 ago. 2025.