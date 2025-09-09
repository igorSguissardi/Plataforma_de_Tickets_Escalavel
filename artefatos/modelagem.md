## Email Sender - Diagrama de Classe

<div align="center">
  <sub>Figura x – Diagram de Classe UML - Email Sender</sub>

  <img src="assets/modelagem/diag-class-email-sender.jpg" width="80" alt="Diagram de Classe UML - Email Sender" border="0">

  <sup>Fonte: Material produzido pelos autores (2025).</sup>
</div>

&emsp;O sistema funciona como uma linha de produção automatizada para envio de e-mails de confirmação de vendas de ingressos. Tudo começa quando uma venda é realizada e os dados são enviados para uma **fila SQS da AWS**, que funciona como uma caixa de entrada digital. Esta fila armazena as informações da venda (nome do cliente, tipo de ingresso, preço, e-mail) de forma segura e organizada, garantindo que nenhuma notificação seja perdida, mesmo em momentos de alto volume de vendas.

&emsp;Quando uma nova mensagem chega na fila SQS, ela automaticamente **dispara uma função Lambda**. Esta função Lambda pega os dados da venda, os organiza em um formato estruturado através da classe `TicketSaleData`, e prepara todas as informações necessárias para criar um e-mail personalizado. O `EmailService` dentro da Lambda é responsável por formatar a mensagem de e-mail com o conteúdo adequado, incluindo detalhes da compra e informações do cliente.

&emsp;Por fim, a função Lambda se conecta com a **API do SendGrid**, que é um serviço especializado em entrega de e-mails. O SendGrid recebe a mensagem formatada através da classe `Mail` e se encarrega de toda a parte técnica complexa: autenticação, roteamento, entrega e monitoramento do e-mail. Ele garante que o e-mail chegue na caixa de entrada do cliente de forma confiável e rápida, retornando uma resposta para a Lambda confirmando se o envio foi bem-sucedido.

&emsp;Todo esse processo acontece de forma **assíncrona e escalável**, ou seja, o sistema pode processar milhares de vendas simultaneamente sem travamentos. Se houver um pico de vendas, mais funções Lambda são automaticamente criadas para lidar com a demanda, e se algo der errado, as mensagens ficam seguras na fila SQS para serem processadas novamente. É uma arquitetura robusta que garante que todos os clientes recebam suas confirmações de compra, independentemente do volume de transações.