import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
} from '@nestjs/websockets';
import { Server, Socket } from 'ws';
import { Injectable } from '@nestjs/common';
import { INotificationService } from 'src/aplication/services/notification.service';

/**
 * @fileoverview Gateway WebSocket responsável pela comunicação em tempo real com os clientes da fila.
 * Gerencia conexões, desconexões, o registro de clientes e o envio de notificações (acesso concedido, atualização de posição).
 * @module QueueGateway
 */

/**
 * Implementação do WebSocket Gateway para o serviço de fila.
 * Atua como o servidor de notificações em tempo real, implementando a interface INotificationService
 * para notificar os clientes sobre seu status na fila e a concessão de acesso.
 */

@Injectable()
@WebSocketGateway({ path: '/queue/ws' })
export class QueueGateway implements INotificationService, OnGatewayConnection, OnGatewayDisconnect {
  
    /**
   * Instância do servidor WebSocket.
   */
  @WebSocketServer()
  server: Server;

  private clients: Map<string, Socket> = new Map();

  getConnectedClients(): Map<string, Socket> {
    return this.clients;
  }

  // Método da interface INotificationService
  notifyAccessGranted(userId: string, token: string): void {
    const client = this.clients.get(userId);
    if (client && client.readyState === client.OPEN) {
      console.log(`[WebSocket] Enviando token de acesso para: ${userId}`);
      client.send(JSON.stringify({
        event: 'accessGranted',
        data: { token }
      }));
    } else {
      console.log(`[WebSocket] Cliente ${userId} não conectado para notificação.`);
    }
  }

  sendPositionUpdate(userId: string, position: number) {
    const client = this.clients.get(userId);
    if (client && client.readyState === client.OPEN) {
      client.send(JSON.stringify({
        event: 'positionUpdate',
        data: { position }
      }));
    }
  }

  // Método do ciclo de vida do Gateway
  handleConnection(client: Socket) {
    console.log('[WebSocket] Novo cliente conectado.');
  }

  // Método do ciclo de vida do Gateway
  handleDisconnect(client: Socket) {
    // Encontra e remove o cliente que desconectou
    this.clients.forEach((socket, userId) => {
      if (socket === client) {
        this.clients.delete(userId);
        console.log(`[WebSocket] Cliente desconectado: ${userId}`);
      }
    });
  }

  // Mensagem que o frontend enviará após conectar para se identificar
  @SubscribeMessage('register')
  handleRegister(client: Socket, payload: { userId: string }): void {
    if (payload.userId) {
      this.clients.set(payload.userId, client);
      console.log(`[WebSocket] Cliente registrado com ID: ${payload.userId}`);
      client.send(JSON.stringify({ event: 'registered', data: 'Você foi registrado com sucesso.' }));
    }
  }
}