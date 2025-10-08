# Aplicação Final
Ao final da implementação, a plataforma atingiu um nível de maturidade que combinan escalabilidade, resiliência e alto desempenho. A solução foi construída sobre uma **arquitetura de microsserviços containerizada com Docker** e **orquestrada pelo Kubernetes**, garantindo total isolamento entre componentes e facilitando o processo de deploy, manutenção e evolução do sistema.

Cada microsserviço foi implementado como um Deployment independente, acompanhado de um Service que assegura a comunicação interna e externa dentro do cluster. Os contêineres foram otimizados por meio de multi-stage builds, reduzindo o tamanho das imagens e aumentando a segurança da aplicação.

Ademais, o Kubernetes realiza o gerenciamento de todo o ciclo de vida da aplicação através de manifests YAML. O tráfego externo é roteado por ALB, que realiza balanceamento de carga, terminação SSL/TLS e verificações de integridade dos pods, garantindo alta disponibilidade. A infraestrutura conta ainda com mecanismos avançados de resiliência e escalabilidade, como o **Horizontal Pod Autoscaler (HPA)**, que ajusta automaticamente o número de réplicas de acordo com métricas de CPU e carga de trabalho, e o **Pod Disruption Budget (PDB)**, que assegura disponibilidade mínima durante atualizações e manutenções planejadas.

Como resultado, a arquitetura final se mostrou resiliente e altamente escalável, capaz de suportar picos de acesso de até 50 mil usuários simultâneos durante períodos de alta demanda, como vendas massivas de ingressos. O vídeo demonstrativo comprova o funcionamento da solução, desde a containerização até o deploy no cluster Kubernetes, evidenciando como o sistema mantém desempenho estável, segurança reforçada e facilidade de manutenção mesmo sob carga intensa.

## Vídeo demonstrativo

Segue o video com a estrutura completa:

https://youtu.be/FpwoM-XJGDA
