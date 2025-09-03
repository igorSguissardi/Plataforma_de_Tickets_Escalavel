# Diagramas de Sequência UML

## Microsserviço Email Sender - Diagrama de Sequência UML

<br>
<div align="center">
    <sub>Microsserviço Email Sender - Diagrama de Sequência UML </sub>
    <br>
    <img src="assets\modelagem\e-mail sender.jpg" width="75%" alt="Microsserviço Email Sender - Diagrama de Sequência UML">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

&emsp;O microsserviço de envio de e-mails tem como função principal receber dados de vendas de ingressos efetuadas e disparar notificações por e-mail para os clientes de forma assíncrona e escalável. Implementado como uma função AWS Lambda em Python, o serviço utiliza a API externa do SendGrid para garantir a entrega dos e-mails transacionais, aproveitando a infraestrutura especializada de delivery de e-mails que o SendGrid oferece.

&emsp;O fluxo inicia quando o sistema de vendas publica um evento na fila de mensagens contendo os dados da transação, incluindo informações do cliente e detalhes do pedido. A fila então aciona automaticamente a função Lambda, que extrai os dados da mensagem recebida e constrói o objeto Mail com as informações necessárias como remetente, destinatário, assunto e conteúdo HTML do e-mail.

&emsp;A função Lambda estabelece comunicação com a API do SendGrid através de uma requisição POST autenticada, enviando o objeto de e-mail formatado para o endpoint /v3/mail/send. O SendGrid processa a requisição, entrega o e-mail ao destinatário e retorna uma resposta contendo o status da operação, corpo da resposta e cabeçalhos HTTP, que são então logados pela função Lambda para monitoramento e debugging.

&emsp;Após o processamento bem-sucedido, a função Lambda confirma o recebimento da mensagem na fila, completando o ciclo de processamento. O tratamento de erros é implementado através de blocos try-catch que capturam exceções durante a comunicação com o SendGrid, garantindo que falhas sejam adequadamente registradas e que o sistema mantenha sua robustez operacional.