/**
 * @file Arquivo que contém a implementação do repositório de filas utilizando Redis.
 *
 * @description
 * Esta classe implementa a interface IQueueRepository, utilizando o tipo de dado
 * Sorted Set (ZSET) do Redis para gerenciar as filas de eventos de forma eficiente.
 * A pontuação (score) do ZSET é o 'entryTime' (timestamp), garantindo que a fila
 * seja First-In, First-Out (FIFO).
 */

import { Injectable, Inject } from "@nestjs/common";
import { Redis } from 'ioredis'
import { IQueueRepository } from "src/domain/repositories/queue.repository";
import { QueuePosition } from "src/domain/entities/queue-position.entity";
import { REDIS_CLIENT } from "./redis.module";

@Injectable()

export class RedisQueueRepository implements IQueueRepository {
    constructor (@Inject(REDIS_CLIENT) private readonly redis: Redis){}

     /**
     * Adiciona um usuário à fila de um evento no Redis.
     *
     * Utiliza o entryTime como pontuação (score) para inserção no Sorted Set.
     * O campo 'position' da entidade é atualizado com a posição recém-obtida.
     *
     * @param {QueuePosition} queuePosition - Entidade contendo userId, eventId e entryTime.
     * @returns {Promise<QueuePosition>} A entidade QueuePosition atualizada com sua posição na fila.
     */
    async add(queuePosition: QueuePosition): Promise<QueuePosition>{
        const key = `queue:${queuePosition.eventId}`
        await this.redis.zadd(key, queuePosition.entryTime, queuePosition.userId)
        const rank = await this.redis.zrank(key, queuePosition.userId)
        queuePosition.position = rank !== null ? rank + 1 : undefined;
        return queuePosition
    }

    async findPosition(userId: string, eventId: string): Promise<number | null> {
    const key = `queue:${eventId}`;
    const rank = await this.redis.zrank(key, userId);

    return rank !== null ? rank + 1 : null;
  }
  /**
     * Encontra e retorna o próximo lote de usuários no início da fila.
     *
     * Utiliza o comando ZRANGE para buscar os membros com os scores mais baixos.
     *
     * @param {string} eventId - O ID do evento da fila.
     * @param {number} batchSize - O número máximo de usuários a serem retornados.
     * @returns {Promise<QueuePosition[]>} Um array de entidades QueuePosition.
   */
  async findNextInQueue(eventId: string, batchSize: number): Promise<QueuePosition[]> {
    const key = `queue:${eventId}`;
    const userIds = await this.redis.zrange(key, 0, batchSize - 1);

    if (userIds.length === 0) {
      return [];
    }
    
    return userIds.map(userId => QueuePosition.create({ userId, eventId }));
  }

  async remove(users: QueuePosition[]): Promise<void> {
    if (users.length === 0) {
      return;
    }
    const eventId = users[0].eventId;
    const key = `queue:${eventId}`;
    const userIds = users.map(user => user.userId);
    
    await this.redis.zrem(key, ...userIds);
  }
}