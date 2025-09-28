export interface QueuePositionProps {
    userId: string;
    eventId: string;
    entryTime: number;
    position?: number;
}

export class QueuePosition{
    public readonly userId: string;
    public readonly eventId: string;
    public readonly entryTime: number;
    public position?: number;

    private constructor(props: QueuePositionProps){
        Object.assign(this, props);
    }

    public static create(data: {userId: string; eventId: string}): QueuePosition{
        return new QueuePosition({
            ...data,
            entryTime: Date.now()
        })
    }
}