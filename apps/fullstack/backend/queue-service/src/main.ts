import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { WsAdapter } from '@nestjs/platform-ws';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  app.enableCors(); 
  
  app.useWebSocketAdapter(new WsAdapter(app));
  
  const port = process.env.PORT ?? 3005; 
  await app.listen(port);
  console.log(`🚀 Queue Service está rodando na porta ${port}`);
}
bootstrap();