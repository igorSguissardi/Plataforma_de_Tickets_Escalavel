import { Module } from '@nestjs/common';

import { SubscriptionModule } from './subscription.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { SqsModule } from './sqs.module';


@Module({
  imports: [
    SqsModule,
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
