import { QueuePosition } from "src/domain/entities/queue-position.entity";
import { IQueueRepository } from "src/domain/repositories/queue.repository";
export declare class JoinQueueUseCase {
    private readonly queueRepository;
    constructor(queueRepository: IQueueRepository);
    execute(data: {
        userId: string;
        eventId: string;
    }): Promise<QueuePosition>;
}
