# Relatório

## Descrição dos componentes e justificativa para as suas escolhas

&nbsp;A infraestrutura para a plataforma de venda de tickets foi provisionada na Amazon Web Services (AWS) utilizando a ferramenta de Infraestrutura como Código (IaC) Terraform. A arquitetura foi projetada para atender a requisitos rigorosos de alta disponibilidade (superior a 99%), baixa latência (abaixo de 300 milissegundos) e alta concorrência, suportando picos de até 50.000 usuários simultâneos. Cada componente foi selecionado para construir uma base robusta, segura e escalável, seguindo as melhores práticas de nuvem. 

As menções aos componentes da arquitetura a seguir foram feitos com base no código Terraform.

### Fundações da Rede: Amazon VPC

&nbsp;A base de toda a infraestrutura é uma **Amazon Virtual Private Cloud (VPC)**, que funciona como uma rede virtual privada e isolada na nuvem AWS. Esta VPC, configurada com o bloco CIDR `10.0.0.0/16`, encapsula todos os recursos, garantindo o isolamento da rede e o controle total sobre o ambiente. Para permitir que os recursos na VPC resolvam nomes de domínio públicos, as opções `enable_dns_hostnames` e `enable_dns_support` foram ativadas.

&nbsp;Para garantir a alta disponibilidade, a arquitetura de rede foi distribuída em múltiplas Zonas de Disponibilidade (Availability Zones - AZs). Foram criadas duas sub-redes públicas e duas sub-redes privadas. As **sub-redes públicas** são projetadas para hospedar recursos que precisam de acesso direto à internet, como o control plane do Kubernetes e as instâncias de backend que servem o tráfego de usuários. Elas são conectadas à internet através de um **Internet Gateway (IGW)**, e uma tabela de rotas (`aws_route_table.public`) direciona todo o tráfego de saída (`0.0.0.0/0`) para este gateway.

&nbsp;As **sub-redes privadas** são designadas para recursos que não devem ser acessíveis publicamente, como a instância do banco de dados. Esta separação é um pilar de segurança fundamental. Para permitir que os recursos nessas sub-redes acessem a internet para atualizações de software ou chamadas a APIs externas, sem expô-los a conexões de entrada, um **NAT Gateway** foi provisionado em uma das sub-redes públicas. A tabela de rotas privada (`aws_route_table.private`) direciona o tráfego de saída para este NAT Gateway, que utiliza um **Elastic IP (EIP)** para ter um endereço de IP público estático. Essa configuração assegura que o banco de dados permaneça protegido enquanto mantém a conectividade de saída necessária.

---

### Camada de Segurança: Security Groups

&nbsp;A segurança da rede em nível de instância é gerenciada por **Security Groups**, que atuam como firewalls virtuais com estado. A arquitetura implementa uma estratégia de segurança em camadas com três grupos distintos:

1.  **`k8s_control_plane_sg`**: Este grupo protege o nó mestre do Kubernetes. Ele permite o tráfego de entrada em portas essenciais para a comunicação do cluster (6443, 2379-2380, 10250, etc.) apenas de dentro da própria VPC. O acesso SSH (porta 22) é permitido de qualquer lugar para fins de gerenciamento, uma configuração que pode ser restringida em produção para IPs específicos.
2.  **`backend_sg`**: Protege as instâncias do backend (worker nodes do Kubernetes). Permite o tráfego público nas portas HTTP (80) e HTTPS (443), além de uma porta de aplicação específica (3000). Crucialmente, ele permite a comunicação do control plane nas portas necessárias para o funcionamento do Kubelet e dos serviços de rede do cluster, reforçando a integração segura entre os componentes do Kubernetes.
3.  **`database_sg`**: Este é o grupo mais restritivo, seguindo o princípio do menor privilégio. Ele protege a instância do banco de dados e permite tráfego de entrada apenas nas portas de banco de dados (ex: PostgreSQL 5432) e SSH (22), e **exclusivamente** a partir de instâncias que estão no grupo de segurança do backend (`backend_sg`). Isso significa que o banco de dados está completamente isolado da internet pública e só pode ser acessado pela camada de aplicação, uma prática essencial para a segurança dos dados.

---

### Camada de Computação: Amazon EC2

&nbsp;As cargas de trabalho são executadas em instâncias **Amazon Elastic Compute Cloud (EC2)**. A seleção da imagem (`data.aws_ami.ubuntu`) garante que as instâncias sejam lançadas com uma versão atualizada e padronizada do Ubuntu Server. A configuração define três tipos de instâncias:

* **`k8s_control_plane`**: Uma instância `t3.medium` na sub-rede pública, atuando como o cérebro do cluster Kubernetes.
* **`backend`**: Uma instância `t3.large`, também na sub-rede pública, que serve como worker node. O tipo `t3.large` foi escolhido para fornecer mais recursos de CPU e memória para a execução das aplicações que processarão as solicitações dos usuários. Embora configurada como uma única instância, esta camada é projetada para ser gerenciada por um **Amazon EC2 Auto Scaling Group** em um ambiente de produção. Isso permitirá escalar horizontalmente o número de instâncias de backend em resposta à demanda, sendo necessário para suportar os 50.000 usuários simultâneos.
* **`database`**: Uma instância `t3.medium` localizada na sub-rede privada para máxima segurança.

&nbsp;Para otimizar o desempenho, todas as instâncias utilizam volumes de armazenamento **EBS do tipo `gp3`**. Esta é a última geração de volumes SSD de uso geral, oferecendo um excelente equilíbrio entre custo e performance. Notavelmente, a instância de banco de dados está configurada com **IOPS provisionadas** (`iops = 3000`), garantindo um desempenho de disco consistente e de alta velocidade, o que é um fator crítico para alcançar a latência de resposta abaixo de 300ms. A criptografia de todos os volumes EBS está habilitada por padrão, garantindo a segurança dos dados em repouso.

---

### Armazenamento e Entrega de Conteúdo: Amazon S3

&nbsp;A interface do usuário (frontend) da plataforma, composta por arquivos estáticos como HTML, CSS e JavaScript, é hospedada em um bucket **Amazon Simple Storage Service (S3)**. O S3 é um serviço de armazenamento de objetos projetado para escalabilidade massiva, disponibilidade de 99,999999999% (11 noves) e baixo custo. Ao servir o frontend diretamente do S3 (configurado como um website estático), a carga sobre as instâncias de computação do backend é drasticamente reduzida, liberando-as para processar exclusivamente a lógica de negócio e as transações de tickets. Isso melhora a performance geral e a capacidade de resposta do sistema. O versionamento do bucket está ativado (`aws_s3_bucket_versioning`), o que protege contra exclusões acidentais e permite a fácil reversão para versões anteriores dos arquivos, contribuindo para a resiliência e a disponibilidade da plataforma.

---

### Desacoplamento e Resiliência: Amazon SQS

&nbsp;Para lidar com os picos massivos de tráfego esperados durante o lançamento de vendas de ingressos, a arquitetura utiliza o **Amazon Simple Queue Service (SQS)**. Duas filas principais foram criadas: `events_queue` e `notifications_queue`. O SQS atua como um buffer assíncrono que desacopla o frontend do backend. Quando um usuário tenta comprar um ingresso, em vez de o backend processar a solicitação imediatamente, ele pode simplesmente enviar uma mensagem para uma fila SQS.

Essa abordagem oferece várias vantagens cruciais:

1.  **Absorção de Picos**: A fila pode absorver milhares de solicitações por segundo, evitando que o backend fique sobrecarregado. Isso é essencial para manter a estabilidade do sistema durante picos de 50.000 usuários.
2.  **Resiliência**: Se um serviço de backend falhar temporariamente, as solicitações não são perdidas; elas permanecem na fila para serem processadas assim que o serviço se recuperar.
3.  **Durabilidade**: Para garantir que nenhuma mensagem seja perdida devido a falhas de processamento, cada fila principal está associada a uma **Dead Letter Queue (DLQ)**. Se uma mensagem falhar no processamento várias vezes (definido por `maxReceiveCount`), ela é automaticamente movida para a DLQ para análise posterior, sem interromper o fluxo de novas mensagens.

Este padrão de desacoplamento com filas é uma estratégia projetada para construir sistemas distribuídos altamente disponíveis e escaláveis, capazes de lidar com cargas de trabalho imprevisíveis e intensas.

## Documentação da Infraestrutura AWS

### Configuração Base e Gerenciamento de Versões

&nbsp;A infraestrutura implementada utiliza o Terraform como ferramenta de Infrastructure as Code (IaC), estabelecendo uma base sólida para o provisionamento e gerenciamento de recursos na Amazon Web Services. O código define requisitos específicos de versionamento, exigindo o Terraform versão 1.0 ou superior para garantir compatibilidade com as funcionalidades mais recentes e estabilidade operacional.

&nbsp; provider AWS é configurado utilizando a versão 5.x da HashiCorp, que oferece suporte completo aos serviços mais modernos da AWS e mantém compatibilidade com as APIs atualizadas. Esta versão específica garante acesso a recursos avançados de computação, rede e armazenamento necessários para atender aos requisitos de performance estabelecidos para o projeto. Adicionalmente, o provider random versão 3.x é incorporado para geração de valores aleatórios seguros, essenciais para criação de identificadores únicos, senhas e chaves de criptografia que garantem a segurança da infraestrutura.

### Arquitetura Regional e Configuração de Ambiente

&nbsp;A implementação adota uma abordagem multi-regional flexível, com configuração padrão na região us-east-1 (Norte da Virgínia), que oferece a ampla gama de serviços AWS e latências otimizadas para aplicações globais. Esta região é estrategicamente escolhida por sua proximidade aos principais data centers de internet e pela disponibilidade de zonas de disponibilidade múltiplas, fundamentais para implementação de arquiteturas altamente disponíveis, também, por ter um preço mais barato por sua utilização.

&nbsp;O sistema de variáveis implementado permite configuração dinâmica do ambiente através da variável "environment", suportando diferentes estágios do ciclo de desenvolvimento como desenvolvimento, staging e produção. Esta abordagem facilita a implementação de pipelines de CI/CD utilizando ferramentas como Jenkins, GitLab CI ou AWS CodePipeline, permitindo que a mesma base de código Terraform seja utilizada para provisionar infraestruturas consistentes em diferentes ambientes.

### Considerações de Performance e Disponibilidade

&nbsp;Para atender aos requisitos de latência inferior a 300 milissegundos e disponibilidade superior a 99%, a arquitetura incorpora componentes específicos da AWS que garantam estes níveis de serviço. A utilização do Amazon CloudFront como Content Delivery Network (CDN) é fundamental para redução de latência, distribuindo conteúdo através de edge locations globais e implementando cache inteligente que aproxima os dados dos usuários finais.

&nbsp;A implementação de Application Load Balancers (ALB) em múltiplas zonas de disponibilidade garante distribuição eficiente de tráfego e failover automático, enquanto o Amazon Route 53 fornece resolução DNS com roteamento baseado em latência e health checks automatizados. Para computação, a utilização de instâncias Amazon EC2 otimizadas para rede, como as famílias C5n ou M5n, combinadas com Enhanced Networking através do Elastic Network Adapter (ENA), garante throughput de rede superior e latências mínimas.

### Estratégias de Armazenamento e Banco de Dados

&nbsp;O armazenamento de dados deve ser implementado utilizando Amazon RDS com Multi-AZ deployment para bancos relacionais, garantindo failover automático e backups contínuos. Para aplicações que demandam latências extremamente baixas, a implementação do Amazon ElastiCache com Redis ou Memcached fornece cache em memória distribuído, reduzindo significativamente os tempos de resposta para consultas frequentes.

&nbsp;O Amazon S3 com Transfer Acceleration e Cross-Region Replication garante armazenamento de objetos com alta disponibilidade e performance otimizada, enquanto o Amazon EBS com volumes GP3 ou io2 fornece armazenamento de bloco com IOPS provisionados para workloads que demandam alta performance de I/O.

### Monitoramento e Observabilidade

&nbsp;A infraestrutura incorpora Amazon CloudWatch para monitoramento de métricas em tempo real, AWS X-Ray para tracing distribuído e análise de performance de aplicações, e Amazon CloudTrail para auditoria e compliance. A implementação de dashboards personalizados no CloudWatch e alertas automatizados via Amazon SNS garante visibilidade completa da saúde da infraestrutura e resposta proativa a incidentes.

&nbsp;Esta arquitetura Terraform estabelece a fundação para uma infraestrutura cloud-native altamente performática, escalável e resiliente, capaz de suportar aplicações críticas com os mais rigorosos requisitos de disponibilidade e latência.