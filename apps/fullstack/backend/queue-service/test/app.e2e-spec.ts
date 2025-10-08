import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';

/**
 * @fileoverview Testes End-to-End (E2E) básicos para a aplicação Queue Service.
 * Utiliza o módulo principal para inicializar a aplicação e o `supertest` para simular requisições HTTP.
 * @module AppE2ESpec
 */

/**
 * Suíte de testes End-to-End para verificar o comportamento da aplicação HTTP.
 * Nota: Embora o nome original seja 'AppController', estes testes cobrem a aplicação inteira (e2e).
 */

describe('AppController (e2e)', () => {

    /**
   * Instância da aplicação NestJS para os testes E2E.
   */
  let app: INestApplication<App>;
  
  /**
   * Hook executado antes de cada teste.
   * Inicializa o módulo de testes, cria a instância da aplicação NestJS
   * e inicia (init) o servidor para que as requisições HTTP possam ser feitas.
   * @returns {Promise<void>}
   */
  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });
});
