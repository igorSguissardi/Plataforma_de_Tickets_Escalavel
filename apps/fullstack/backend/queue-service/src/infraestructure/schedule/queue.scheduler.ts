import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ProcessQueueUseCase } from 'src/aplication/use-cases/process-queue.use-case';
import { CheckQueueStatusUseCase } from 'src/aplication/use-cases/check-queue-status.use-case';
import { QueueGateway } from '../websocket/queue.gateway';

/**
 * @fileoverview Scheduler (Agendador) responsável por processar a fila de espera periodicamente
 * e enviar atualizações de status para os clientes conectados via WebSocket.
 * @module QueueScheduler
 */

/**
 * Classe responsável por executar tarefas agendadas relacionadas à fila.
 * Utiliza cron jobs para processar a fila em intervalos regulares.
 */

@Injectable()
export class QueueScheduler {

  private readonly logger = new Logger(QueueScheduler.name)

  constructor(
    private readonly processQueueUseCase: ProcessQueueUseCase, 
    private readonly queueGateway: QueueGateway,
    private readonly checkQueueStatususeCase: CheckQueueStatusUseCase
  
  ) {}

  @Cron(CronExpression.EVERY_10_SECONDS)
  async handleCron() {
    // Em um sistema real, você teria uma lógica para buscar todos os eventos
    // que estão com vendas ativas no momento.
    // Por exemplo: const activeEventIds = await this.eventService.getActiveEvents();
    // for (const eventId of activeEventIds) { ... }

    // Para este exemplo, vamos processar um evento fixo.
    const MOCKED_ACTIVE_EVENT_ID = '233429bb-c354-46de-acdc-322ce16667ac';
    
    console.log(`[Scheduler] Processando a fila para o evento: ${MOCKED_ACTIVE_EVENT_ID}`);
    await this.processQueueUseCase.execute(MOCKED_ACTIVE_EVENT_ID);


    const connectedClients = this.queueGateway.getConnectedClients()

    for (const userId of connectedClients.keys()){
      try {
        const status = await this.checkQueueStatususeCase.execute({
          userId: userId,
          eventId: MOCKED_ACTIVE_EVENT_ID
        })

        if(status && status.position){
          this.queueGateway.sendPositionUpdate(userId, status.position)
        }


      }
      catch(error){
        if(error.name === 'NotFoundException'){
          this.logger.log(`Usuário ${userId} não está mais na fila. Nenhuma atualização enviada.`)
        } else{
          this.logger.error(`Erro ao buscar status para ${userId}: `, error.message)
        }
      }
    }
  }
}