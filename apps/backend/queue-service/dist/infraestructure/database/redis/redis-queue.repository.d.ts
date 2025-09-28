import { Redis } from 'ioredis';
import { IQueueRepository } from "src/domain/repositories/queue.repository";
import { QueuePosition } from "src/domain/entities/queue-position.entity";
export declare class RedisQueueRepository implements IQueueRepository {
    private readonly redis;
    constructor(redis: Redis);
    add(queuePosition: QueuePosition): Promise<QueuePosition>;
    findPosition(userId: string, eventId: string): Promise<number | null>;
    findNextInQueue(eventId: string, batchSize: number): Promise<QueuePosition[]>;
    remove(users: QueuePosition[]): Promise<void>;
}
