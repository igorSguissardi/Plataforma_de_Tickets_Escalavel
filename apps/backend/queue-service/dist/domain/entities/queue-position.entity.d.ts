export interface QueuePositionProps {
    userId: string;
    eventId: string;
    entryTime: number;
    position?: number;
}
export declare class QueuePosition {
    readonly userId: string;
    readonly eventId: string;
    readonly entryTime: number;
    position?: number;
    private constructor();
    static create(data: {
        userId: string;
        eventId: string;
    }): QueuePosition;
}
