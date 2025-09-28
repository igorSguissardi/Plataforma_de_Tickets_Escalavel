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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueueController = void 0;
const common_1 = require("@nestjs/common");
const join_queu_use_case_1 = require("../../aplication/use-cases/join-queu.use-case");
const check_queue_status_use_case_1 = require("../../aplication/use-cases/check-queue-status.use-case");
const join_queue_dto_1 = require("../dtos/join-queue.dto");
const validate_token_use_case_1 = require("../../aplication/use-cases/validate-token.use-case");
const validate_token_dto_1 = require("../dtos/validate-token.dto");
let QueueController = class QueueController {
    joinQueueUseCase;
    checkQueueStatusUseCase;
    validateTokenUseCase;
    constructor(joinQueueUseCase, checkQueueStatusUseCase, validateTokenUseCase) {
        this.joinQueueUseCase = joinQueueUseCase;
        this.checkQueueStatusUseCase = checkQueueStatusUseCase;
        this.validateTokenUseCase = validateTokenUseCase;
    }
    async join(body) {
        const result = await this.joinQueueUseCase.execute(body);
        return {
            message: 'Você entrou na fila com sucesso.',
            position: result.position
        };
    }
    async getStatus(eventId, userId) {
        try {
            return await this.checkQueueStatusUseCase.execute({ eventId, userId });
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException) {
                return { message: error.message };
            }
            throw error;
        }
    }
    async validateToken(body) {
        console.log('[DEBUG] Recebido pedido para validar token:', body.token);
        const payload = await this.validateTokenUseCase.execute(body.token);
        if (!payload) {
            console.error('[DEBUG] Validação do token FALHOU.');
            return { valid: false };
        }
        console.log('[DEBUG] Validação do token BEM-SUCEDIDA. Payload:', payload);
        return { valid: true, data: payload };
    }
};
exports.QueueController = QueueController;
__decorate([
    (0, common_1.Post)('join'),
    (0, common_1.UsePipes)(new common_1.ValidationPipe()),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [join_queue_dto_1.JoinQueueDto]),
    __metadata("design:returntype", Promise)
], QueueController.prototype, "join", null);
__decorate([
    (0, common_1.Get)('status/:eventId/:userId'),
    __param(0, (0, common_1.Param)('eventId')),
    __param(1, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], QueueController.prototype, "getStatus", null);
__decorate([
    (0, common_1.Post)('validate-token'),
    (0, common_1.UsePipes)(new common_1.ValidationPipe()),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [validate_token_dto_1.ValidateTokenDto]),
    __metadata("design:returntype", Promise)
], QueueController.prototype, "validateToken", null);
exports.QueueController = QueueController = __decorate([
    (0, common_1.Controller)('queue'),
    __metadata("design:paramtypes", [join_queu_use_case_1.JoinQueueUseCase,
        check_queue_status_use_case_1.CheckQueueStatusUseCase,
        validate_token_use_case_1.ValidateTokenUseCase])
], QueueController);
//# sourceMappingURL=queue.controller.js.map