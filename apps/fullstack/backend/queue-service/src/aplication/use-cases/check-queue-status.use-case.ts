// apps\fullstack\backend\queue-service\src\aplication\use-cases\check-queue-status.use-case.ts

/**
 * @file Arquivo que contém a classe de caso de uso (Use Case) para verificar
 * a posição de um usuário em uma fila específica.
 *
 * @description
 * Esta classe encapsula a lógica de negócio para checar o status de um usuário
 * na fila, buscando sua posição no repositório.
 */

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