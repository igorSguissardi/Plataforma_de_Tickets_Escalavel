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
exports.RedisQueueRepository = void 0;
const common_1 = require("@nestjs/common");
const ioredis_1 = require("ioredis");
const queue_position_entity_1 = require("../../../domain/entities/queue-position.entity");
const redis_module_1 = require("./redis.module");
let RedisQueueRepository = class RedisQueueRepository {
    redis;
    constructor(redis) {
        this.redis = redis;
    }
    async add(queuePosition) {
        const key = `queue:${queuePosition.eventId}`;
        await this.redis.zadd(key, queuePosition.entryTime, queuePosition.userId);
        const rank = await this.redis.zrank(key, queuePosition.userId);
        queuePosition.position = rank !== null ? rank + 1 : undefined;
        return queuePosition;
    }
    async findPosition(userId, eventId) {
        const key = `queue:${eventId}`;
        const rank = await this.redis.zrank(key, userId);
        return rank !== null ? rank + 1 : null;
    }
    async findNextInQueue(eventId, batchSize) {
        const key = `queue:${eventId}`;
        const userIds = await this.redis.zrange(key, 0, batchSize - 1);
        if (userIds.length === 0) {
            return [];
        }
        return userIds.map(userId => queue_position_entity_1.QueuePosition.create({ userId, eventId }));
    }
    async remove(users) {
        if (users.length === 0) {
            return;
        }
        const eventId = users[0].eventId;
        const key = `queue:${eventId}`;
        const userIds = users.map(user => user.userId);
        await this.redis.zrem(key, ...userIds);
    }
};
exports.RedisQueueRepository = RedisQueueRepository;
exports.RedisQueueRepository = RedisQueueRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(redis_module_1.REDIS_CLIENT)),
    __metadata("design:paramtypes", [ioredis_1.Redis])
], RedisQueueRepository);
//# sourceMappingURL=redis-queue.repository.js.map