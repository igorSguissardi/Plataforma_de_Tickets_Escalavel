# Inteli - Instituto de Tecnologia e Liderança 

<div style="display: flex; justify-content: center; align-items: center; gap: 20px;">
    <a href="https://www.inteli.edu.br/">
        <img src="assets/readme/inteli.png" alt="Inteli - Instituto de Tecnologia e Liderança" height="80">
    </a>
    <img src="assets/readme/logo_bcgx.png" alt="BCG X" height="80">
</div>

# Plataforma de Alta Escalabilidade e Desempenho para Vendas de Ingressos

## Grupo 2

## Integrantes: 
<div align="center">
  <table>
    <tr>
      <td align="center"><a href="https://www.linkedin.com/in/guilhermelopescarvalho/"><img style=""src="assets/readme/Guilherme_Lopes_de_Carvalho.jpg" alt="" width="100px"><br><sub><b>Guilherme Carvalho</b></sub></a></td>
      <td align="center"><a href="https://www.linkedin.com/in/hbarone/"><img style="" src="assets/readme/henrique.jpg" alt="" width="100px"/><br><sub><b> Henrique Barone</b></sub></a></td>
      <td align="center"><a href="https://www.linkedin.com/in/igor-passo/"><img width="100px" style="" src="assets/readme/igor.jpg" alt=""/><br><sub><b>Igor Oliveira</b></sub></a></td>
       <td align="center"><a href="https://www.linkedin.com/in/jonathanteoalves/"><img style="" width="100px" src="assets/readme/jonathan_alves.jpg"  alt=""/><br><sub><b>Jonathan Alves</b></sub></a></td>
      <td align="center"><a href="https://www.linkedin.com/in/lucasmaga00/"><img style="" width="100px" src="assets/readme/lucas.jpg" alt=""/><br><sub><b>Lucas Rodrigues</b></sub></a></td>
      <td align="center"><a href="https://www.linkedin.com/in/marcoruas/"><img style="" width="100px" src="assets/readme/Marco Ruas Sales Peixoto.jpg" alt=""/><br><sub><b>Marco Peixoto</b></sub></a></td>
      <td align="center"><a href="https://www.linkedin.com/in/wildis-filho/"><img style="" width="100px" src="assets/readme/will.jpg" alt=""/><br><sub><b>Wildisley Filho</b></sub></a></td>
    </tr>
  </table>
</div>

## Professores:
### Orientador 
- <a href="https://www.linkedin.com/in/anacristinadossantos/">Ana Cristina dos Santos</a>

### Instrutores
- [André Godoi](https://www.linkedin.com/in/andregodoichiovato/)
- [Filipe Gonçalves](https://www.linkedin.com/in/filipe-gon%C3%A7alves-08a55015b/)
- [Francisco Escobar](https://www.linkedin.com/in/francisco-escobar/)
- [Lisane Valdo](https://www.linkedin.com/in/lisane-valdo/)
- [Rodolfo Goya](https://www.linkedin.com/in/rodolfo-goya-6ab187/)
- [Tomaz Sasaki](https://www.linkedin.com/in/tmsasaki/)

## 📝 Descrição do projeto

&ensp; A PulseStage, empresa cliente do BCG X, enfrenta instabilidades no sistema de suas aplicações durante picos de acesso na abertura de vendas de ingressos, resultando em quedas de sistema e lentidão, o que causa perdas de receita. O projeto tem como objetivo, juntamente ao BCG X, entregar uma nova arquitetura baseada em microsserviços, containers (Docker), orquestrada com Kubernetes e hospedado em nuvem, garantindo escalabilidade, segurança e uma experiência de compra estável e confiável para os usuários finais.

## 📁 Estrutura de pastas

Dentre os arquivos presentes na raiz do projeto, definem-se:

- <b>readme.md</b>: arquivo que serve como guia e explicação geral sobre o projeto (o mesmo que você está lendo agora);

- <b>apps</b>: todas as aplicações do projeto, como os algoritmos utilizados e a aplicação Web;

- <b>artefatos</b>: documentos do projeto produzidos como entregas técnicas acadêmicas pelos alunos;

- <b>slides</b>: apresentações feitas pelo grupo ao decorrer das sprints.

- <b>Assets</b>: aqui estão os arquivos relacionados a parte gráfica do projeto, como, as imagens e vídeos que os representam.

## 💻 Execução dos Projetos

### Execução no codespaces

O primeiro passo é criar um ambiente no Codespaces.  
Para isso, acesse o repositório por meio do link:  
[https://github.com/Inteli-College/2025-2A-T11-CC07-G02/tree/main](https://github.com/Inteli-College/2025-2A-T11-CC07-G02/tree/main)  
e crie o ambiente conforme ilustrado na imagem abaixo:

<p align="center">
  <img src="assets/readme/codespaces.png" alt="Criando ambiente no Codespaces" width="600px">
</p>

Após clicar no botão, você será direcionado para o Codespaces do GitHub.

Neste ambiente, crie o arquivo `.env` dentro das seguintes pastas:

- apps/fullstack/backend/tickets

```
DB_HOST=CREDENCIAIS DO SEU BANCO DE DADOS
DB_USER=CREDENCIAIS DO SEU BANCO DE DADOS
DB_PASSWORD=CREDENCIAIS DO SEU BANCO DE DADOS
DB_NAME=CREDENCIAIS DO SEU BANCO DE DADOS
DB_PORT=CREDENCIAIS DO SEU BANCO DE DADOS
DB_SSLMODE=CREDENCIAIS DO SEU BANCO DE DADOS
```

- apps/fullstack/backend/basica/auth

```
# Banco de Dados
DATABASE_URL=CREDENCIAIS DO SEU BANCO DE DADOS
DATABASE_ECHO=False

# Segurança JWT
SECRET_KEY=troque-esta-chave-no-producao
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# Email
EMAIL_FROM=seuemail@dominio.com
EMAIL_PASSWORD=sua_senha_de_email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USE_TLS=True

# Reset de Senha
PASSWORD_RESET_TOKEN_EXPIRE_HOURS=1
FRONTEND_URL=http://localhost:3000

# Aplicação
APP_NAME=Sistema de Autenticação
APP_VERSION=2.0.0
DEBUG=False
ENVIRONMENT=development

# API
API_V1_PREFIX=/api/auth
HOST=0.0.0.0
PORT=8084

# CORS
ALLOWED_ORIGINS=*

# Segurança de Senha
PASSWORD_MIN_LENGTH=8
PASSWORD_REQUIRE_UPPERCASE=True
PASSWORD_REQUIRE_LOWERCASE=True
PASSWORD_REQUIRE_NUMBERS=True
PASSWORD_REQUIRE_SPECIAL=False

# Rate Limiting
RATE_LIMIT_PER_MINUTE=60
LOGIN_RATE_LIMIT_PER_MINUTE=5

# Logging
LOG_LEVEL=INFO
LOG_FORMAT=%(asctime)s - %(name)s - %(levelname)s - %(message)s
```

- apps/fullstack/backend/basica/events

```
AWS_ACCESS_KEY_ID=DADOS DO DYNAMO NA AWS
AWS_SECRET_ACCESS_KEY=DADOS DO DYNAMO NA AWS
AWS_SESSION_TOKEN=DADOS DO DYNAMO NA AWS
AWS_REGION=REGIÃO DAS INSTANCIAS
JWT_SECRET="troque-esta-chave-no-producao"
TICKETS_SERVICE_URL="http://tickets_service:8001/createTickets"
```

Ao final, você deverá ter uma tela semelhante a esta:

<p align="center">
  <img src="" alt="Arquivos .env criados" width="600px">
</p>

Após os arquivos `.env` terem sido criados, execute o seguinte comando no terminal do Codespaces:

```bash
cd apps
docker-compose up -d --build
```

Com isso, as imagens serão criadas e a aplicação poderá ser acessada pelas portas disponíveis em uma aba ao lado do terminal:

<p align="center">
  <img src="assets/readme/portas.png" alt="Portas disponíveis" width="600px">
</p>

## 🗃 Histórico de lançamentos
* 0.5.0 - 09/10/2025
    * [sprint 5] MVP Final.
* 0.4.0 - 25/09/2025
    * [sprint 4] Arquitetura Final da Solução.
* 0.3.0 - 11/09/2025
    * [sprint 3] Infraestrutura e Integração da Aplicação.
* 0.2.0 - 28/08/2025
    * [sprint 2] Desenvolvimento do Front-End e Back-End.
* 0.1.0 - 14/08/2025
    * [sprint 1] MVP Inicial da Aplicação.

## 🚀 Aplicação em Produção

A aplicação PulseStage está disponível para acesso público através do seguinte link:

🔗 **[Acesse a aplicação em produção](http://meu-projeto-dev-frontend-77dca42a.s3-website-us-east-1.amazonaws.com/)**

### Recursos Disponíveis:
- **Frontend**: Interface completa para usuários finais
- **Autenticação**: Sistema de login e registro de usuários
- **Eventos**: Visualização e compra de ingressos
- **Fila Virtual**: Sistema inteligente de gerenciamento de filas
- **Responsividade**: Compatível com desktop e mobile

## 📋 Licença/License

<a href="https://github.com/Inteli-College/2025-2A-T11-CC07-G02">Plataforma de Alta Escalabilidade e Desempenho para Vendas de Ingressos</a> © 2025 by <a href="https://github.com/Inteli-College/2025-2A-T11-CC07-G02">INTELI, Guilherme Lopes de Carvalho, Henrique Gomes Pitol Barone, Igor Paço Sguissardi de Oliveira, Jonathan Teodoro Alves,  Lucas Magalhães Castro Rodrigues, Marco Ruas Sales Peixoto, Wildisley José de Souza Filho</a> is licensed under <a href="https://creativecommons.org/licenses/by/4.0/">Creative Commons Attribution 4.0 International</a><img src="https://mirrors.creativecommons.org/presskit/icons/cc.svg" alt="" style="max-width: 1em;max-height:1em;margin-left: .2em;"><img src="https://mirrors.creativecommons.org/presskit/icons/by.svg" alt="" style="max-width: 1em;max-height:1em;margin-left: .2em;">