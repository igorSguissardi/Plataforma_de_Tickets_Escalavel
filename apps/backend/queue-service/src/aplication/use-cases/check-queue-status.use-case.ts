import { Injectable, Inject, NotFoundException } from "@nestjs/common";
import { IQueueRepository } from "src/domain/repositories/queue.repository";

@Injectable()
export class CheckQueueStatusUseCase {
    constructor(
        @Inject(IQueueRepository)
        private readonly queueRepository: IQueueRepository,
    ){}

    async execute(data: {userId: string, eventId: string}): Promise<{position: number}>{
        const position = await this.queueRepository.findPosition(data.userId, data.eventId)

        if(position === null){
            throw new NotFoundException(`Usuário não encontrado na fila para este evento.`)
        }

        return { position }
    }
}