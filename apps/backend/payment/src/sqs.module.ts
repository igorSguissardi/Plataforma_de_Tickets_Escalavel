import { Module } from '@nestjs/common';
import { SqsModule as NestSqsModule } from '@ssut/nestjs-sqs';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PostMessageUseCase } from 'src/aplication/use-cases/post-message.use-cases';
import { FifoGateway } from 'src/aplication/ports/fifo.gateway';
import { SqsGateway } from 'src/infraestructure/gateways/sqs-gateway';

@Module({
  imports: [
    ConfigModule,
    NestSqsModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        producers: [
          {
            name: configService.get<string>('SQS_PRODUCER_NAME') ?? 'nome',
            queueUrl:
              configService.get<string>('SQS_QUEUE_URL') ??
              'url',
            region: configService.get<string>('SQS_REGION') ?? 'us-east-1',
          },
        ],
        consumers: [],
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [
    PostMessageUseCase,
    {
      provide: FifoGateway,
      useClass: SqsGateway,
    },
  ],
  exports: [PostMessageUseCase, FifoGateway],
})
export class SqsModule {}
