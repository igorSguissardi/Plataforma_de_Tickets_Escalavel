import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'ws';
import { INotificationService } from 'src/aplication/services/notification.service';
export declare class QueueGateway implements INotificationService, OnGatewayConnection, OnGatewayDisconnect {
    server: Server;
    private clients;
    notifyAccessGranted(userId: string, token: string): void;
    handleConnection(client: Socket): void;
    handleDisconnect(client: Socket): void;
    handleRegister(client: Socket, payload: {
        userId: string;
    }): void;
}
