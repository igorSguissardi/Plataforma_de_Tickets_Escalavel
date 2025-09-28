import { QueuePosition } from '../entities/queue-position.entity';
export declare abstract class IQueueRepository {
    abstract add(QueuePosition: QueuePosition): Promise<QueuePosition>;
    abstract findPosition(userId: string, eventId: string): Promise<number | null>;
    abstract findNextInQueue(eventId: string, batchSize: number): Promise<QueuePosition[]>;
    abstract remove(users: QueuePosition[]): Promise<void>;
}
