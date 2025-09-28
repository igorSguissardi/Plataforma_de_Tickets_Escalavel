import { JoinQueueUseCase } from 'src/aplication/use-cases/join-queu.use-case';
import { CheckQueueStatusUseCase } from 'src/aplication/use-cases/check-queue-status.use-case';
import { JoinQueueDto } from '../dtos/join-queue.dto';
import { ValidateTokenUseCase } from 'src/aplication/use-cases/validate-token.use-case';
import { ValidateTokenDto } from '../dtos/validate-token.dto';
export declare class QueueController {
    private readonly joinQueueUseCase;
    private readonly checkQueueStatusUseCase;
    private readonly validateTokenUseCase;
    constructor(joinQueueUseCase: JoinQueueUseCase, checkQueueStatusUseCase: CheckQueueStatusUseCase, validateTokenUseCase: ValidateTokenUseCase);
    join(body: JoinQueueDto): Promise<{
        message: string;
        position: number | undefined;
    }>;
    getStatus(eventId: string, userId: string): Promise<{
        position: number;
    } | {
        message: string;
    }>;
    validateToken(body: ValidateTokenDto): Promise<{
        valid: boolean;
        data?: undefined;
    } | {
        valid: boolean;
        data: any;
    }>;
}
