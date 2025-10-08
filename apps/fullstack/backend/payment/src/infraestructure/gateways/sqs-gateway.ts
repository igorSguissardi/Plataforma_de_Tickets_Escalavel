/**
 * @fileoverview Implementação do gateway de fila FIFO (First-In, First-Out) usando AWS SQS.
 * Esta classe atua como um adaptador entre a aplicação e o serviço SQS.
 */

import { Injectable } from '@nestjs/common';
import { SqsService } from '@ssut/nestjs-sqs';
import { FifoGateway } from 'src/aplication/ports/fifo.gateway';
import { Fifo } from 'src/domain/fifo.entity';

/**
 * @class SqsGateway
 * @implements {FifoGateway}
 * @description Implementação concreta do FifoGateway que utiliza o serviço AWS SQS
 * para enviar mensagens para filas FIFO.
 */

@Injectable()
export class SqsGateway implements FifoGateway {
  constructor(private readonly sqsService: SqsService) {}

  async postMessage(id: string, body: any): Promise<Fifo> {
    await this.sqsService.send('ticketsProducer1', {
      id,
      body,
    });

    
    const fifo = new Fifo();
    fifo.id = id;
    fifo.body = body;
    return fifo;
  }
}
