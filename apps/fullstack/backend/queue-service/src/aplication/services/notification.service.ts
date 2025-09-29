export abstract class INotificationService {
    abstract notifyAccessGranted(userId: string, token: string): void;
}