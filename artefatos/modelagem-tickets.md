# Modelagem de Software

## Diagrama de classes

<!--> Parte do tickets-->

- O Microsserviço Tickets atua na função de gerenciar os ingressos no sistema. Ele possui os atributos: ID; TicketTypeId, que diz respeito ao ID de identificação do tipo de ingresso utilizado; Sector, em qual setor o usuário comprou o ingresso; Price, preço do ingresso; Status, se o ingresso está disponível para compra ou não; Type, Tipo de ingresso. Esse serviço possui relação com a classe de eventos e Auth, tendo relação 1..1 no lado de eventos e Auth e relação 0..n do seu lado com Auth e 1..n do seu lado com Events.

### Tickets

<br>
<div align="center">
    <sub>Figura X - Diagrama de Classes - Tickets</sub>
    <br>
    <img src="assets/modelagem/tickets_classes.png" width="100%" alt="Diagrama de Classes - Tickets">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

O diagrama descreve a arquitetura de um sistema de gerenciamento de ingressos estruturado em camadas, seguindo uma abordagem de separação de responsabilidades. Cada camada possui um papel específico e se conecta às demais para garantir que os dados fluam corretamente, desde a requisição inicial até a persistência no banco de dados.

---

#### Fluxo Geral do Sistema
1. O **Controller** é a porta de entrada, recebendo solicitações externas (como criar ingressos, consultar por evento ou usuário, comprar ingressos, etc.).
2. Essas requisições são encaminhadas ao **UseCase**, que contém a lógica de negócio necessária para validar e processar as operações.
3. O **UseCase** utiliza o **Repository** para consultar ou armazenar informações no banco de dados.
4. As entidades do domínio estão representadas em **Models**, que estruturam como os dados de ingressos são organizados.
5. Para trafegar informações entre as camadas de forma simplificada e segura, são usados os **DTOs (Data Transfer Objects)**.

---

#### Controller
O **Controller** é responsável por expor os serviços do sistema. Ele recebe as chamadas externas e invoca os métodos correspondentes do **UseCase**.  
Exemplo: quando o cliente solicita a compra de um ingresso, o `BuyTicket()` do Controller aciona o `BuyTicket()` do UseCase, que trata a lógica da compra.

---

#### UseCase
O **UseCase** centraliza a lógica de negócio. Ele interpreta as requisições vindas do Controller e garante que as regras sejam seguidas antes de interagir com o Repository ou retornar respostas.  
Por exemplo, antes de criar ingressos, o UseCase pode validar a existência do evento e verificar se há tipos de ingressos cadastrados.  
Ele também transforma entidades de **Models** em **DTOs**, para que os dados retornem em um formato adequado.

---

#### Repository
O **Repository** encapsula o acesso a dados. Sua função é fornecer métodos para persistência e recuperação no banco de dados.  
Ele implementa operações como:
- Criar ingressos (`CreateTickets()`),
- Buscar ingressos por evento (`GetTicketsByEventID()`),
- Buscar ingressos por usuário (`GetTicketsByUserID()`),
- Recuperar ingressos individuais (`GetTicketByID()`).

O UseCase delega ao Repository todas as operações de persistência, mantendo a lógica de negócio desacoplada do banco.

---

#### Models
A camada de **Models** define a entidade principal do sistema: o **Ticket** (ingresso).  
Essa classe contém os atributos que caracterizam um ingresso, como:
- Identificador (`ID`),
- Tipo de ingresso (`TicketTypeId`),
- Setor e preço,
- Evento ao qual pertence (`EventID`),
- Usuário associado (`UserID`),
- Status e quantidade.

Esses modelos são a representação real dos objetos no domínio e são usados pelo Repository para persistência e pelo UseCase para aplicar regras de negócio.

---

#### DTOs (Data Transfer Objects)
Os **DTOs** atuam como estruturas auxiliares para transportar dados entre camadas sem expor diretamente os **Models**.  
Eles têm papéis específicos:
- **order_dto**: representa uma solicitação de compra, contendo `TicketTypeID` e `UserID`.  
- **ticket_response_dto**: utilizado para retornar os dados de um ingresso, com `TicketID` e `TicketType`.  
- **tickets_dto**: agrupa informações de vários ingressos, como setor, tipo, preço, evento e quantidade disponível.

Dessa forma, os DTOs organizam as informações que trafegam entre **Controller**, **UseCase** e camadas externas (como APIs ou interfaces de usuário).

---

#### Relações Entre as Classes
- O **Controller** chama diretamente o **UseCase**, atuando apenas como mediador das solicitações externas.
- O **UseCase** utiliza o **Repository** para persistir ou recuperar informações de ingressos.  
- O **UseCase** também interage com **Models** para aplicar regras sobre os dados antes de salvá-los ou retorná-los.  
- Os **DTOs** são usados tanto na entrada (ex.: `order_dto` em uma compra de ingresso) quanto na saída (ex.: `ticket_response_dto` como resposta ao cliente).
- O **Repository** trabalha diretamente com os **Models**, garantindo que os dados no banco estejam em conformidade com o domínio.

---

#### Resumo
Esse design segue um padrão de **camadas bem definidas**:
- **Controller** → Interface externa, recebe requisições.  
- **UseCase** → Coração da aplicação, processa regras de negócio.  
- **Repository** → Persistência e acesso a dados.  
- **Models** → Estruturas que representam os ingressos.  
- **DTOs** → Objetos de transporte de dados entre camadas.  

Assim, o sistema garante organização, desacoplamento e facilidade de manutenção, permitindo que cada camada evolua de forma independente.

## Diagrama de Sequência

### Tickets

<br>
<div align="center">
    <sub>Figura X - Diagrama de Sequências (Sucesso) - Tickets</sub>
    <br>
    <img src="assets/modelagem/tickets_sequencia_sucesso.png" width="100%" alt="Diagrama de Sequências (Sucesso) - Tickets">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

<br>
<div align="center">
    <sub>Figura X - Diagrama de Sequências (Falha) - Tickets</sub>
    <br>
    <img src="assets/modelagem/tickets_sequencia_falha.png" width="100%" alt="Diagrama de Sequências (Falha) - Tickets">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

Os diagramas de sequência representam os principais fluxos de interação do microsserviço **Tickets**, contemplando tanto os cenários de **sucesso** quanto os de **falha**.  
Eles descrevem como os atores externos (Gerente de Evento e Usuário) interagem com as camadas do sistema (**TicketController**, **TicketUseCase** e **TicketRepository**) e como essas, por sua vez, acessam o banco de dados.

---

### **Cenários de Sucesso**
O diagrama de sucesso ilustra quatro operações principais:

1. **Criação de Tickets com Sucesso**  
   - O gerente de evento envia uma requisição `POST /createTickets`.  
   - O Controller valida o JSON recebido e repassa a solicitação ao UseCase.  
   - O UseCase gera os identificadores únicos para os tickets, agrupa em lotes e solicita ao Repository a inserção em banco.  
   - O Repository grava os ingressos no banco em lotes de até 100 registros, retornando a confirmação da criação.  
   - O fluxo finaliza com a resposta **201 Created** e a lista de tickets gerados.

2. **Consulta de Tipos de Ticket com Sucesso**  
   - O usuário solicita `GET /tickets/event/{eventID}/types`.  
   - O Controller encaminha ao UseCase, que consulta os tickets pelo ID do evento.  
   - O Repository retorna os tickets encontrados.  
   - O UseCase remove duplicatas e retorna os tipos disponíveis.  
   - O sistema responde com **200 OK** e a lista de tipos de ingresso.

3. **Compra de Ticket com Sucesso**  
   - O usuário envia `POST /buyTicket`.  
   - O Controller valida o JSON e repassa ao UseCase.  
   - O UseCase procura um ticket disponível no banco e inicia uma transação.  
   - O Repository bloqueia o ticket (`SELECT FOR UPDATE`), altera seu status para “sold” e confirma a transação.  
   - A resposta final retorna **200 OK** com a mensagem de compra realizada com sucesso.

4. **Consulta de Tickets do Usuário com Sucesso**  
   - O usuário solicita `GET /tickets/user/{userID}`.  
   - O Controller encaminha ao UseCase, que requisita ao Repository os tickets do usuário.  
   - O Repository retorna a lista de tickets encontrados.  
   - O UseCase converte os dados para o formato de saída esperado (DTO).  
   - O sistema responde com **200 OK** e os tickets do usuário.

---

### **Cenários de Falha**
O diagrama de falha detalha as situações em que erros podem ocorrer, contemplando sete casos:

1. **Falha na Criação de Tickets – JSON Inválido**  
   - A requisição chega malformada ao Controller.  
   - O sistema retorna **400 Bad Request** com erro de parsing.

2. **Falha na Criação de Tickets – Erro no Banco**  
   - O JSON é válido, mas ocorre erro de conexão ou constraint ao salvar no banco.  
   - O sistema retorna **500 Internal Server Error**.

3. **Falha na Compra – JSON Inválido**  
   - Campos obrigatórios ausentes ou formato incorreto no JSON.  
   - O sistema retorna **400 Bad Request**.

4. **Falha na Compra – Ticket Indisponível**  
   - Nenhum ticket disponível para o tipo solicitado.  
   - O sistema retorna **404 Not Found**.

5. **Falha na Compra – Race Condition**  
   - Dois usuários tentam comprar o mesmo ticket quase simultaneamente.  
   - O sistema executa um `ROLLBACK` da transação e retorna **404 Not Found**.

6. **Falha na Compra – Erro de Transação**  
   - Durante a compra, ocorre falha no `COMMIT` (timeout, deadlock ou falha de rede).  
   - O sistema retorna **500 Internal Server Error**.

7. **Falha na Consulta – Erro no Banco**  
   - Durante a busca por tickets do usuário, ocorre falha de conexão com o banco.  
   - O sistema retorna **500 Internal Server Error**.

---

### **Resumo**
Esses diagramas mostram como o microsserviço **Tickets** trata tanto os fluxos normais de operação quanto as condições excepcionais.  
- O **cenário de sucesso** garante que tickets sejam criados, consultados e comprados corretamente, assegurando consistência transacional.  
- O **cenário de falha** evidencia os mecanismos de validação, rollback e tratamento de erros para garantir a robustez do sistema.  