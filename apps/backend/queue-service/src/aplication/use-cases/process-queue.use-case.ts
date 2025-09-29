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