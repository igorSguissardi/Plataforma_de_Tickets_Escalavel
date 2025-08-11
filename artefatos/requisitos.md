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

| RNF## | Aspecto de Qualidade (conforme quadro de Software Product Quality) | Descrição |
|-------|---------------------------------------------------------------------|-----------|
| RNF01 | Reliability / Availability                                         | O sistema deve estar disponível ao menos 99% do tempo. |
| RNF02 | Flexibility / Scalability                                           | O sistema não deve apresentar qualquer problema de desempenho até, pelo menos, 50.000 usuários simultâneos. |
| RNF03 | Performance Efficiency / Time Behaviour                             | O sistema deve operar com uma latência menor ou igual a 300 ms. |
| RNF04 | Interaction Capability / Operability                                | O usuário deve conseguir concluir uma compra em menos de 30 minutos, desde que tenha conseguido uma reserva. |
| RNF05 | Functional Suitability / Functional Correctness                     | O sistema deve garantir, de forma absoluta e sem exceções, que a venda de ingressos não ultrapasse a capacidade disponível do local, utilizando mecanismos transacionais ou de controle concorrente que impeçam overbooking. |
| RNF06 | Interaction Capability / Appropriateness Recognizability            | A interface deve ser intuitiva, com no máximo três cliques para o usuário acessar a página de compra de ingressos. |
| RNF07 | Security / Confidentiality & Integrity                              | Todas as senhas de usuários devem ser armazenadas utilizando hash seguro (e.g., bcrypt, Argon2) com salt, garantindo confidencialidade e integridade. |
| RNF08 | Reliability / Recoverability                                        | Em caso de falha no serviço, a recuperação deve ocorrer em até 5 minutos. |
| RNF09 | Compatibility / Co-existence & Interoperability                     | O sistema deve ser compatível com os navegadores de sistema desktop Chrome, Firefox, Safari e Edge nas últimas duas versões. |
| RNF10 | Maintainability / Modularity & Analysability                        | O código-fonte deve seguir um padrão de desenvolvimento documentado, facilitando a manutenção e evolução do sistema. |
| RNF11 | Integrity / Concurrency Control | O sistema deve impedir a venda de ingressos além da capacidade do local por meio de controle transacional e locks, garantindo que nunca haja overselling (venda superior à capacidade). |
| RNF12 | Flexibility / Adaptability                                           | O sistema deve manter a usabilidade e integridade visual em diferentes resoluções e sistemas operacionais de desktop (Windows, macOS e Linux), sem exigir ajustes manuais por parte do usuário. |
| RNF13 | Safety | O sistema deve bloquear automaticamente tentativas de compra que ultrapassem limites definidos por CPF, evitando atividades suspeitas que possam comprometer a segurança do evento ou dos participantes. |


<p align="center">
    <sup>Fonte: Material produzido pelos autores (2025).</sup>
</p>

Os requisitos não funcionais criados pelo grupo definem com clareza as restrições do projeto e atendem aos principais aspectos de qualidade definidos pela ISO 25010.

Com os requisitos funcionais e não funcionais bem definidos, é possível estabelecer critérios de aceite que serão utilizados futuramente para a testagem e validação do software desenvolvido pelo grupo.

## Referências

ISO 25000. ISO/IEC 25010, 2024. Disponível em: https://iso25000.com/index.php/en/iso-25000-standards/iso-25010. Acesso em: 07 ago. 2025.