// Arquivo: app.e2e-spec.ts
// Caminho: apps/fullstack/payment/test/app.e2e-spec.ts
/**
 * @file Testes End-to-End (E2E) para o módulo principal da aplicação de pagamentos (AppModule).
 *
 * @description
 * Os testes E2E validam o comportamento da aplicação a partir da perspectiva do usuário,
 * interagindo com o servidor HTTP real.
 */

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

/**
 * @description Suite de testes End-to-End para as rotas do AppController.
 *
 * @param app - Instância da aplicação NestJS.
 */

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;


    /**
     * @description Configura o módulo de testes antes de cada teste, criando uma instância
     * do NestJS Application.
     *
     * @returns {Promise<void>}
   */
  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

    /**
     * @description Testa a rota GET / (rota padrão) para garantir que ela retorne
     * o status 200 e a mensagem esperada.
     *
     * @returns {Promise<request.Response>}
   */
  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });
});
