import { ProcessQueueUseCase } from 'src/aplication/use-cases/process-queue.use-case';
export declare class QueueScheduler {
    private readonly processQueueUseCase;
    constructor(processQueueUseCase: ProcessQueueUseCase);
    handleCron(): Promise<void>;
}
