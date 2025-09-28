import { IQueueRepository } from "src/domain/repositories/queue.repository";
export declare class CheckQueueStatusUseCase {
    private readonly queueRepository;
    constructor(queueRepository: IQueueRepository);
    execute(data: {
        userId: string;
        eventId: string;
    }): Promise<{
        position: number;
    }>;
}
