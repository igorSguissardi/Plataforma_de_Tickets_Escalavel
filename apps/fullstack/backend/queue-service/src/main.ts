import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { WsAdapter } from '@nestjs/platform-ws';

/**
 * @fileoverview Ponto de entrada (bootstrap) da aplicação Queue Service.
 * Inicializa o servidor NestJS, configura o CORS, o adaptador WebSocket e inicia a escuta na porta definida.
 */

/**
 * Função principal para inicializar e configurar o servidor NestJS.
 * 1. Cria a instância da aplicação a partir do AppModule.
 * 2. Habilita o CORS (Cross-Origin Resource Sharing).
 * 3. Configura o adaptador WebSocket (usando ws) para comunicação em tempo real.
 * 4. Inicia o servidor na porta especificada pelas variáveis de ambiente (padrão: 3005).
 * @returns {Promise<void>}
 */

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  app.enableCors(); 
  
  app.useWebSocketAdapter(new WsAdapter(app));
  
  const port = process.env.PORT ?? 3005; 
  await app.listen(port);
  console.log(`🚀 Queue Service está rodando na porta ${port}`);
}
bootstrap();