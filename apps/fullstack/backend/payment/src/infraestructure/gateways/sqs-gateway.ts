import { Injectable } from '@nestjs/common';
import { SqsService } from '@ssut/nestjs-sqs';
import { FifoGateway } from 'src/aplication/ports/fifo.gateway';
import { Fifo } from 'src/domain/fifo.entity';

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
