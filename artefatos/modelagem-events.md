
# Diagrama de Sequência - Fluxo de criação de Eventos

O fluxo de criação de eventos é um processo sequencial crítico que coordena a validação, persistência e sincronização de dados entre diferentes serviços, envolvendo três cenários possíveis: criação bem-sucedida, detecção de duplicidade e falha na sincronização com tickets. O processo adota uma abordagem onde a criação de um evento precede a criação dos tickets associados, priorizando a disponibilidade do fluxo principal mas introduzindo complexidades de tratamento quando ocorrem falhas na etapa final. A integração entre o Events Service e Tickets Service é realizada de forma síncrona, garantindo feedback imediato sobre o resultado completo da operação, porém criando dependências temporais que podem afetar o tempo de resposta em cenários de falhas de rede ou indisponibilidade de serviços.

## Fluxo Principal - Caminho de Sucesso

![alt text](./assets/modelagem-events/image.png)

### Entrada e Validação Inicial
O processo inicia quando o organizador submete um formulário completo com dados do evento e configurações de tickets. O frontend realiza validações básicas antes de enviar os dados para o backend. Esta validação client-side reduz chamadas desnecessárias ao servidor e melhora a experiência do usuário.

### Verificação de Duplicidade
O primeiro passo crítico no backend é verificar se já existe um evento com o mesmo nome na mesma data. Esta verificação acontece através de uma consulta ao banco de dados que retorna eventos existentes com essas características. Se a consulta retorna uma lista vazia, o sistema entende que o evento é único e pode prosseguir.

### Criação e Persistência
Uma vez confirmado que o evento é único, o sistema gera um identificador único para o evento e preenche este ID em todos os tickets que serão criados. Isso garante a integridade referencial entre evento e tickets. O evento é então salvo no banco de dados e o sistema recebe confirmação de que a operação foi bem-sucedida.

### Sincronização com Tickets
Com o evento persistido, o sistema faz uma chamada para o serviço de tickets, enviando todos os dados necessários para criar os tickets associados. Esta operação é síncrona - o sistema aguarda a resposta do serviço de tickets antes de continuar. Em caso de sucesso, o serviço retorna a confirmação de quantos tickets foram criados.

### Resposta Final
Quando ambas as operações (evento e tickets) são bem-sucedidas, o sistema retorna uma resposta de sucesso para o frontend contendo os dados completos do evento criado. O usuário recebe uma mensagem confirmando que o evento foi criado com a quantidade de tickets disponibilizada.

---


## Fluxo de Erro - Evento Duplicado
![alt text](./assets/modelagem-events/image2.png)

### Detecção Precoce de Conflito
Este fluxo representa o cenário onde o organizador tenta criar um evento que já existe no sistema. O processo segue normalmente até a etapa de verificação de duplicidade. Quando o sistema consulta o banco de dados buscando eventos com o mesmo nome e data, a consulta retorna pelo menos um evento existente.

### Interrupção Imediata
Ao detectar a duplicidade, o sistema imediatamente interrompe o processo. Não há tentativa de gerar IDs, salvar dados ou chamar serviços externos. Esta estratégia de "falha rápida" economiza recursos computacionais e reduz a latência da resposta de erro.

### Comunicação do Erro
O sistema propaga o erro através de todas as camadas mantendo o contexto específico da falha. O frontend recebe uma resposta de erro estruturada que permite exibir uma mensagem clara para o usuário, explicando que já existe um evento com essas características e sugerindo alterações.

---

## Fluxo de Erro - Falha nos Tickets
![alt text](./assets/modelagem-events/image3.png)

### Sucesso Parcial
Este é o cenário mais complexo do sistema. O processo segue normalmente através de todas as etapas: validação de duplicidade passa, o evento é gerado com ID único e salvo com sucesso no banco de dados. O problema surge na última etapa, quando o sistema tenta criar os tickets associados.

### Falha na Sincronização
A chamada para o serviço de tickets falha por diversos motivos possíveis: o serviço pode estar indisponível, pode haver erro de validação nos dados dos tickets, timeout de rede, ou erro interno do serviço. O importante é que, neste ponto, o evento já foi persistido no banco de dados.

### Estado Inconsistente
Esta situação cria um estado temporariamente inconsistente no sistema: existe um evento válido no banco de dados, mas não há tickets associados a ele. Esta inconsistência pode afetar outras funcionalidades do sistema que dependem da relação evento-tickets.

### Tratamento e Recuperação
O sistema detecta a falha na criação dos tickets e retorna um erro para o usuário. A mensagem indica que houve um problema interno e sugere tentar novamente. Do ponto de vista técnico, este cenário pode requerer intervenção manual ou processos automatizados de limpeza e reconciliação de dados.

--- 