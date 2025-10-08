import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ScheduleModule } from '@nestjs/schedule';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { IQueueRepository } from '../domain/repositories/queue.repository';
import { RedisQueueRepository } from './database/redis/redis-queue.repository';
import { RedisModule } from './database/redis/redis.module';

import { JoinQueueUseCase } from 'src/aplication/use-cases/join-queu.use-case';
import { ProcessQueueUseCase } from 'src/aplication/use-cases/process-queue.use-case';
import { CheckQueueStatusUseCase } from 'src/aplication/use-cases/check-queue-status.use-case';

import { ITokenService } from 'src/aplication/services/token.service';
import { JwtTokenService } from './auth/jwt-token.service';

import { INotificationService } from 'src/aplication/services/notification.service';
import { QueueGateway } from './websocket/queue.gateway';

import { QueueController } from './http/queue.controller';
import { QueueScheduler } from './schedule/queue.scheduler';
import { ValidateTokenUseCase } from 'src/aplication/use-cases/validate-token.use-case';

/**
 * @fileoverview Módulo principal da aplicação 'queue-service'.
 * Agrega todas as dependências, controladores, provedores e casos de uso relacionados
 * à gestão da fila de espera e notificação em tempo real.
 * @module QueueModule
 */

/**
 * Módulo raiz para o Serviço de Fila (Queue Service).
 * Configura o acesso ao Redis, agendamento de tarefas e o serviço de JWT,
 * além de fazer o binding (ligação) entre interfaces de domínio e implementações de infraestrutura.
 */

@Module({
  imports: [
    RedisModule,
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_QUEUE_SECRET'),
      }),
    }),
  ],
  controllers: [QueueController],
  providers: [
    JoinQueueUseCase,
    ProcessQueueUseCase,
    CheckQueueStatusUseCase,
    ValidateTokenUseCase,
    QueueScheduler,
    {
      provide: IQueueRepository,
      useClass: RedisQueueRepository,
    },
    {
      provide: ITokenService,
      useClass: JwtTokenService,
    },
    {
      provide: INotificationService,
      useClass: QueueGateway,
    },
    QueueGateway, 
  ],
})
export class QueueModule {}