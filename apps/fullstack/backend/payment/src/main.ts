// src/main.ts

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
// Prometheus metrics
import { collectDefaultMetrics, register } from 'prom-client';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    rawBody: true,
  });

  const configService = app.get(ConfigService);

  // Enable default Prometheus metrics
  collectDefaultMetrics();

  // Expose /metrics endpoint
  const server = app.getHttpAdapter().getInstance();
  server.get('/metrics', async (_req: any, res: any) => {
    res.setHeader('Content-Type', register.contentType);
    res.end(await register.metrics());
  });

  app.enableCors();
  await app.listen(configService.get('GLOBAL.PORT') ?? 3001);
}
bootstrap();
