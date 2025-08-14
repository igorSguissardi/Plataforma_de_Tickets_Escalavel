# Requisitos do Sistema

A especificação de requisitos do sistema é uma das primeiras etapas do desenvolvimento de software. Nesta etapa, são definidos os requisitos funcionais e não funcionais do sistema, que representam as regras e características de funcionamento do software entregue pelo grupo.

Os requisitos funcionais representam as funcionalidades que o sistema deve oferecer, descrevendo de maneira clara o que ele precisa fazer para atender às necessidades dos usuários.

Já os requisitos não funcionais referem-se a como as funcionalidades e serviços de uma solução serão oferecidos ao usuário, contemplando características de qualidade de software [(ISO 25000, 2024)](#referências).

## Requisitos funcionais

Os requisitos funcionais foram idealizados considerando o TAPI do projeto e a pesquisa realizada no [Entendimento do Usuário](entendimento-usuario.md), separando claramente os requisitos de usuário, que estão mais próximos do problema, dos requisitos de sistema, que estão mais próximos da solução.

<p align="center">
    <sub>Tabela 1 - Requisitos Funcionais</sub>
</p>

| RF#  | Caso de uso                  | Descrição                                                                                                          | Critério de aceitação |
|------|------------------------------|----------------------------------------------------------------------------------------------------------------------|-----------------------|
| RF1  | Visualizar eventos            | Permitir que o usuário visualize os eventos disponíveis para compra na plataforma.                                 | O usuário acessa a página de eventos e visualiza a lista completa de eventos disponíveis. |
| RF2  | Comprar ingressos             | Permitir que o usuário compre ingressos dentro da plataforma, somente quando estiver logado.                       | O usuário logado seleciona um evento, escolhe o tipo e quantidade de ingressos, efetua o pagamento e recebe a confirmação. |
| RF3  | Visualizar ingressos          | Permitir que o usuário consulte os ingressos comprados.                                                             | O usuário acessa a área “Meus ingressos” e visualiza todos os ingressos comprados, com detalhes do evento. |
| RF4  | Autenticar                    | Permitir que o usuário inicie uma sessão na plataforma para conseguir comprar ingressos e visualizar seus históricos. | O usuário informa login e senha válidos e é direcionado para a área logada da plataforma. |
| RF5  | Pesquisar eventos             | Permitir que o usuário pesquise eventos disponíveis por meio de uma barra de pesquisa.                             | O usuário digita palavras-chave na barra de pesquisa e o sistema retorna eventos relacionados. |
| RF6  | Filtrar por tipo de evento    | Permitir que o usuário filtre subcategorias dos eventos, como o gênero do evento.                                   | O usuário seleciona um filtro (ex.: gênero musical) e a lista de eventos é atualizada conforme o critério escolhido. |
| RF7  | Escolher o tipo de ingresso   | No momento da compra, permitir que o usuário escolha um tipo de ingresso específico disponível para compra.         | O usuário escolhe um tipo de ingresso disponível (ex.: PCD, inteira, meia) antes de finalizar a compra e o valor muda de acordo com o tipo de ingresso. |
| RF8  | Cadastrar                     | Permitir que o usuário crie uma conta na aplicação para conseguir comprar ingressos.                                | O usuário informa os dados obrigatórios, confirma o cadastro e recebe uma mensagem de validação. |
| RF9  | Enviar ingresso por e-mail    | Enviar o ingresso comprado pelo usuário por e-mail.                                                                 | Após a compra, o sistema envia o ingresso para o e-mail cadastrado pelo usuário. |


<p align="center">
    <sup>Fonte: Material produzido pelos autores (2025).</sup>
</p>

Com estes requisitos, todas as dores do cliente são sanadas e o sistema seguirá os requisitos necessários para funcionar conforme o planejado.

## Requisitos não funcionais

Os requisitos não funcionais do projeto, em parte, já estavam claros após o *kick-off* com o parceiro, quando foram apresentadas diversas métricas a serem atingidas. Entretanto, nem todas contemplavam todas as qualidades do software definidas pela ISO 25010. Assim, a entrevista realizada pelo grupo no [Entendimento do Usuário](entendimento-usuario.md) foi extremamente importante para a definição dos demais requisitos não funcionais.

<p align="center">
    <sub>Tabela 2 - Requisitos Não Funcionais</sub>
</p>

| RNF## | Descrição | Aspecto de qualidade | Possível teste |
|-------|-----------|----------------------|----------------|
| RNF01 | O sistema deve estar disponível ao menos 99% do tempo. | Reliability / Availability | Configurar monitoramento de uptime por 30 dias (pings HTTP a cada 1 min) e gerar relatório mensal. Aceite: disponibilidade ≥ 99% (indisponibilidade mensal ≤ 7h12m). |
| RNF02 | O sistema não deve apresentar qualquer problema de desempenho até, pelo menos, 50.000 usuários simultâneos. | Flexibility / Scalability | Executar teste de carga com 50.000 VUs. Aceite: erro ≤ 1%. |
| RNF03 | O sistema deve operar com uma latência menor ou igual a 300 ms. | Performance Efficiency / Time Behaviour | Rodar teste sintético contínuo nos endpoints. Aceite: p95 ≤ 300 ms em carga nominal e p95 ≤ 300 ms no cenário do RNF02. |
| RNF04 | O usuário deve conseguir concluir uma compra em menos de 30 minutos, desde que tenha conseguido uma reserva. | Interaction Capability / Operability | Teste de usabilidade com 5+ participantes. Aceite: ≥ 95% concluem em < 30 min. |
| RNF05 | O sistema deve garantir, de forma absoluta e sem exceções, que a venda de ingressos não ultrapasse a capacidade disponível do local, utilizando mecanismos transacionais ou de controle concorrente que impeçam overbooking. | Functional Suitability / Functional Correctness | Simular N+K compras concorrentes para um evento com capacidade N. Aceite: total emitido = N; excedentes retornam erro consistente; verificação por contagem no banco e logs. |
| RNF06 | A interface deve ser intuitiva, com no máximo três cliques para o usuário acessar a página de compra de ingressos. | Interaction Capability / Appropriateness Recognizability | Teste de usabilidade com 5+ participantes. Aceite: ≤ 3 cliques em todos os perfis de usuário. |
| RNF07 | Todas as senhas de usuários devem ser armazenadas utilizando hash seguro (e.g., bcrypt, Argon2) com salt, garantindo confidencialidade e integridade. | Security / Confidentiality & Integrity | Inspecionar DB e logs. Aceite: 100% das senhas com hash+salt. |
| RNF08 | O sistema deve ser compatível com os navegadores de sistema desktop Chrome, Firefox, Safari e Edge nas últimas duas versões. | Compatibility / Co-existence & Interoperability | Rodar a aplicação em cada um dos navegadores. Aceite: 0 defeitos críticos. |
| RNF09 | O código-fonte deve seguir um padrão de desenvolvimento documentado, facilitando a manutenção e evolução do sistema. | Maintainability / Modularity & Analysability | Entregar o código para todos os colaboradores e verificar o entendimento de todos. Aceite: Nenhum questionamento por parte da equipe. |
| RNF10 | O sistema deve impedir a venda de ingressos além da capacidade do local por meio de controle transacional e locks, garantindo que nunca haja overselling (venda superior à capacidade). | Integrity / Concurrency Control | Teste de concorrência no “último ingresso”: duas transações competindo. Aceite: exatamente uma confirma e a outra falha/é reprocessada. |
| RNF11 | O sistema deve manter a usabilidade e integridade visual em diferentes resoluções e sistemas operacionais de desktop (Windows, macOS e Linux), sem exigir ajustes manuais por parte do usuário. | Flexibility / Adaptability | Rodar a aplicação em cada um dos sistemas operacionais. Aceite: 0 defeitos críticos. |
| RNF12 | O sistema deve bloquear automaticamente tentativas de compra que ultrapassem limites definidos por CPF, evitando atividades suspeitas que possam comprometer a segurança do evento ou dos participantes. | Safety | Teste de regra antifraude: simular tentativas que excedam o limite por CPF em janelas definidas. Aceite: bloqueio imediato. |

<p align="center">
    <sup>Fonte: Material produzido pelos autores (2025).</sup>
</p>

Os requisitos não funcionais criados pelo grupo definem com clareza as restrições do projeto e atendem aos principais aspectos de qualidade definidos pela ISO 25010.

Com os requisitos funcionais e não funcionais bem definidos, é possível estabelecer critérios de aceite que serão utilizados futuramente para a testagem e validação do software desenvolvido pelo grupo.

## Referências

ISO 25000. ISO/IEC 25010, 2024. Disponível em: https://iso25000.com/index.php/en/iso-25000-standards/iso-25010. Acesso em: 07 ago. 2025.