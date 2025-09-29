import { Injectable, Inject } from "@nestjs/common";
import { QueuePosition } from "src/domain/entities/queue-position.entity";
import { IQueueRepository } from "src/domain/repositories/queue.repository";

@Injectable()
export class JoinQueueUseCase {
    constructor(
        @Inject(IQueueRepository)
        private readonly queueRepository: IQueueRepository
    ){}

    async execute(data: {userId: string; eventId: string}): Promise<QueuePosition>{
        const queuePosition = QueuePosition.create(data);
        const result = await this.queueRepository.add(queuePosition)
        return result;
    }
}