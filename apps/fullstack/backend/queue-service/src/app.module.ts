import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { QueueModule } from './infraestructure/queue.module';

/**
 * @fileoverview Módulo raiz (root module) da aplicação NestJS.
 * Responsável por importar módulos centrais, como a configuração de ambiente,
 * e o módulo principal de funcionalidades (QueueModule).
 * @module AppModule
 */

/**
 * Módulo principal da aplicação Queue Service.
 * É o ponto de entrada da arquitetura modular do NestJS, carregando todas
 * as configurações e funcionalidades necessárias.
 */

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, 
    }),
    
    QueueModule, 
  ],

  controllers: [],
  providers: [],
})
export class AppModule {}