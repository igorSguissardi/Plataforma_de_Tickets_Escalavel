# Aplicação — Resumo Kubernetes

O cluster Kubernetes orquestra todos os serviços: Frontend, Authentication, Events, Tickets, Booking, Payment e banco de dados. Cada serviço roda em Deployment com Service para comunicação interna/externa.

Adições importantes:
- HPA (Horizontal Pod Autoscaler): autoescalonamento por CPU e métricas customizadas para ajustar réplicas conforme a carga.
- PDB (Pod Disruption Budget): garante disponibilidade mínima durante upgrades e manutenções planejadas.

Arquitetura enxuta, resiliente e com escalabilidade automática.

Segue o video com a estrutura completa:
https://youtu.be/FpwoM-XJGDA