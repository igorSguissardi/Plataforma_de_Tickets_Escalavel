// apps\fullstack\backend\queue-service\src\aplication\use-cases\join-queu.use-case.ts

/**
 * @file Arquivo que contém a classe de caso de uso (Use Case) para adicionar
 * um usuário à fila de um evento.
 *
 * @description
 * Esta classe encapsula a lógica de negócio para criar uma nova QueuePosition
 * e persistir o usuário na fila através do repositório.
 */

import { Injectable, Inject } from "@nestjs/common";
import { QueuePosition } from "src/domain/entities/queue-position.entity";
import { IQueueRepository } from "src/domain/repositories/queue.repository";

@Injectable()
export class JoinQueueUseCase {
    constructor(
        @Inject(IQueueRepository)
        private readonly queueRepository: IQueueRepository
    ){}

    /**
     * Executa o caso de uso: adiciona um usuário à fila de um evento.
     *
     * @param {object} data - Objeto contendo os IDs do usuário e do evento.
     * @param {string} data.userId - O ID único do usuário a ser adicionado.
     * @param {string} data.eventId - O ID único do evento cuja fila o usuário entrará.
     * @returns {Promise<QueuePosition>} Uma Promise que resolve para a entidade QueuePosition criada.
     */

    async execute(data: {userId: string; eventId: string}): Promise<QueuePosition>{
        const queuePosition = QueuePosition.create(data);
        const result = await this.queueRepository.add(queuePosition)
        return result;
    }
}