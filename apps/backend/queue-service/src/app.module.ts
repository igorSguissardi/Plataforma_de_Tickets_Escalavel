import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { QueueModule } from './infraestructure/queue.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, 
    }),
    
    QueueModule, 
  ],

  controllers: [],
  providers: [],
})
export class AppModule {}