import { Module } from '@nestjs/common';
import { Redis } from 'ioredis';

/**
 * @fileoverview Módulo responsável pela configuração e inicialização do cliente Redis.
 * Este módulo provê uma instância configurada do cliente Redis para ser injetada em outros
 * serviços da aplicação (Queue Service).
 * @module RedisModule
 */

/**
 * Chave de injeção de dependência para o cliente Redis.
 * Usada para referenciar a instância do cliente Redis configurada.
 * @type {string}
 */

export const REDIS_CLIENT = 'REDIS_CLIENT';

/**
 * Módulo NestJS para gerenciamento da conexão com o Redis.
 * Configura e exporta o cliente Redis (usando a biblioteca ioredis) para ser usado
 * em toda a aplicação. A configuração de host e porta é feita via variáveis de ambiente.
 */

@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      useFactory: () => {
        return new Redis({
          host: process.env.REDIS_HOST || 'localhost',
          port: parseInt(process.env.REDIS_PORT || '6379', 10),
        });
      },
      },
    ],
  exports: [REDIS_CLIENT],
})
export class RedisModule {}