// apps\fullstack\backend\queue-service\src\aplication\use-cases\process-queue.use-case.ts

/**
 * @file Arquivo que contém a classe de caso de uso (Use Case) para processar
 * a fila de espera de um evento.
 *
 * @description
 * Esta classe é responsável por buscar um lote de usuários no início da fila,
 * gerar um token de acesso para cada um e notificá-los, para em seguida removê-los da fila.
 */

import { Injectable, Inject } from '@nestjs/common'
import { IQueueRepository } from 'src/domain/repositories/queue.repository'
import { ITokenService } from '../services/token.service'
import { INotificationService } from '../services/notification.service'

@Injectable()
export class ProcessQueueUseCase {
    private readonly BATCH_SIZE = 500;
    private readonly TOKEN_EXPIRATION = '15m'

    constructor(
        @Inject(IQueueRepository) private readonly queueRepo: IQueueRepository,
        @Inject(ITokenService) private readonly tokenService: ITokenService,
        @Inject(INotificationService) private readonly notificationService: INotificationService
    ){}

     /**
     * Executa o caso de uso: processa um lote de usuários no início da fila de um evento.
     *
     * A operação inclui: 1) Buscar os próximos usuários. 2) Gerar um token de acesso para cada.
     * 3) Notificar o usuário com o token. 4) Remover os usuários processados da fila.
     *
     * @param {string} eventId - O ID único do evento cuja fila será processada.
     * @returns {Promise<void>} Uma Promise que resolve quando o processamento do lote estiver completo.
     */

    async execute(eventId: string){
        const usersToProcess = await this.queueRepo.findNextInQueue(
            eventId,
            this.BATCH_SIZE
        )

        console.log(`[ProcessQueueCase] Encontrados ${usersToProcess.length} usuários para processar (BATCH_SIZE=${this.BATCH_SIZE})`)

        if (usersToProcess.length === 0) return

        for (const user of usersToProcess) {
            const payload = { sub: user.userId, eventId: user.eventId };
            const token = this.tokenService.generate(
                payload,
                this.TOKEN_EXPIRATION,
            )

            this.notificationService.notifyAccessGranted(user.userId, token)
        }

        await this.queueRepo.remove(usersToProcess)
    }
}