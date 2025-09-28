import { IQueueRepository } from 'src/domain/repositories/queue.repository';
import { ITokenService } from '../services/token.service';
import { INotificationService } from '../services/notification.service';
export declare class ProcessQueueUseCase {
    private readonly queueRepo;
    private readonly tokenService;
    private readonly notificationService;
    private readonly BATCH_SIZE;
    private readonly TOKEN_EXPIRATION;
    constructor(queueRepo: IQueueRepository, tokenService: ITokenService, notificationService: INotificationService);
    execute(eventId: string): Promise<void>;
}
