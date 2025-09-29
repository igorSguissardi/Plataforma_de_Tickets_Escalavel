import { Injectable, Inject } from "@nestjs/common";
import { Redis } from 'ioredis'
import { IQueueRepository } from "src/domain/repositories/queue.repository";
import { QueuePosition } from "src/domain/entities/queue-position.entity";
import { REDIS_CLIENT } from "./redis.module";

@Injectable()

export class RedisQueueRepository implements IQueueRepository {
    constructor (@Inject(REDIS_CLIENT) private readonly redis: Redis){}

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