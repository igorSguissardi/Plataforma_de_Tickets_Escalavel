import { Module } from '@nestjs/common';

import { SubscriptionModule } from './subscription.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { SqsModule } from '@ssut/nestjs-sqs';

@Module({
  imports: [
    SqsModule.register({
      consumers: [],
      producers: [{
        name: "ticketsProducer1",
        queueUrl: "https://sqs.us-east-1.amazonaws.com/910812706971/send-tickets",
        region: "us-east-1"
      }],
    }),
    SubscriptionModule,
    AuthModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
