"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var _a, _b;
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueueGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const ws_1 = require("ws");
const common_1 = require("@nestjs/common");
let QueueGateway = class QueueGateway {
    server;
    clients = new Map();
    notifyAccessGranted(userId, token) {
        const client = this.clients.get(userId);
        if (client && client.readyState === client.OPEN) {
            console.log(`[WebSocket] Enviando token de acesso para: ${userId}`);
            client.send(JSON.stringify({
                event: 'accessGranted',
                data: { token }
            }));
        }
        else {
            console.log(`[WebSocket] Cliente ${userId} não conectado para notificação.`);
        }
    }
    handleConnection(client) {
        console.log('[WebSocket] Novo cliente conectado.');
    }
    handleDisconnect(client) {
        this.clients.forEach((socket, userId) => {
            if (socket === client) {
                this.clients.delete(userId);
                console.log(`[WebSocket] Cliente desconectado: ${userId}`);
            }
        });
    }
    handleRegister(client, payload) {
        if (payload.userId) {
            this.clients.set(payload.userId, client);
            console.log(`[WebSocket] Cliente registrado com ID: ${payload.userId}`);
            client.send(JSON.stringify({ event: 'registered', data: 'Você foi registrado com sucesso.' }));
        }
    }
};
exports.QueueGateway = QueueGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", typeof (_a = typeof ws_1.Server !== "undefined" && ws_1.Server) === "function" ? _a : Object)
], QueueGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('register'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [typeof (_b = typeof ws_1.Socket !== "undefined" && ws_1.Socket) === "function" ? _b : Object, Object]),
    __metadata("design:returntype", void 0)
], QueueGateway.prototype, "handleRegister", null);
exports.QueueGateway = QueueGateway = __decorate([
    (0, common_1.Injectable)(),
    (0, websockets_1.WebSocketGateway)({ path: '/queue/ws' })
], QueueGateway);
//# sourceMappingURL=queue.gateway.js.map