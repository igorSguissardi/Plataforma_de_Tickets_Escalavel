"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueueModule = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const schedule_1 = require("@nestjs/schedule");
const config_1 = require("@nestjs/config");
const queue_repository_1 = require("../domain/repositories/queue.repository");
const redis_queue_repository_1 = require("./database/redis/redis-queue.repository");
const redis_module_1 = require("./database/redis/redis.module");
const join_queu_use_case_1 = require("../aplication/use-cases/join-queu.use-case");
const process_queue_use_case_1 = require("../aplication/use-cases/process-queue.use-case");
const check_queue_status_use_case_1 = require("../aplication/use-cases/check-queue-status.use-case");
const token_service_1 = require("../aplication/services/token.service");
const jwt_token_service_1 = require("./auth/jwt-token.service");
const notification_service_1 = require("../aplication/services/notification.service");
const queue_gateway_1 = require("./websocket/queue.gateway");
const queue_controller_1 = require("../infraestructure/http/queue.controller");
const queue_scheduler_1 = require("./schedule/queue.scheduler");
const validate_token_use_case_1 = require("../aplication/use-cases/validate-token.use-case");
let QueueModule = class QueueModule {
};
exports.QueueModule = QueueModule;
exports.QueueModule = QueueModule = __decorate([
    (0, common_1.Module)({
        imports: [
            redis_module_1.RedisModule,
            schedule_1.ScheduleModule.forRoot(),
            config_1.ConfigModule.forRoot({
                isGlobal: true,
            }),
            jwt_1.JwtModule.registerAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: async (configService) => ({
                    secret: configService.get('JWT_QUEUE_SECRET'),
                }),
            }),
        ],
        controllers: [queue_controller_1.QueueController],
        providers: [
            join_queu_use_case_1.JoinQueueUseCase,
            process_queue_use_case_1.ProcessQueueUseCase,
            check_queue_status_use_case_1.CheckQueueStatusUseCase,
            validate_token_use_case_1.ValidateTokenUseCase,
            queue_scheduler_1.QueueScheduler,
            {
                provide: queue_repository_1.IQueueRepository,
                useClass: redis_queue_repository_1.RedisQueueRepository,
            },
            {
                provide: token_service_1.ITokenService,
                useClass: jwt_token_service_1.JwtTokenService,
            },
            {
                provide: notification_service_1.INotificationService,
                useClass: queue_gateway_1.QueueGateway,
            },
            queue_gateway_1.QueueGateway,
        ],
    })
], QueueModule);
//# sourceMappingURL=queue.module.js.map