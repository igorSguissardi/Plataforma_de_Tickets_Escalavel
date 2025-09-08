
# Events Microservice - Technical Overview


O Events Microservice é uma aplicação Go estruturada em Clean Architecture com três camadas principais: HTTP, Business e Data. O EventController gerencia endpoints REST usando Gin, trabalhando exclusivamente com DTOs para isolar a API das estruturas internas. O EventUsecase concentra a lógica de negócio, validações e orquestração entre camadas, enquanto o EventRepository abstrai a persistência.

A entidade Event representa o núcleo do domínio, composta por Location, Organizer e múltiplos Tickets. Esta modelagem reflete as necessidades reais do negócio mantendo integridade referencial. Os DTOs servem como contratos da API, permitindo evolução independente entre interface externa e modelo interno.

A infraestrutura utiliza DynamoDB para dados estruturados e S3 para upload de arquivos, aproveitando características nativas de escalabilidade e performance da AWS. O repository encapsula essas integrações, permitindo mudanças tecnológicas futuras sem impactar as camadas superiores da aplicação.

![alt text](./assets/image.png)