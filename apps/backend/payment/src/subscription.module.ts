import { Module } from '@nestjs/common';
import { SubscriptionController } from 'src/infraestructure/http/subscription.controller';
import { StripeModule} from '@golevelup/nestjs-stripe';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CreatePaymentIntentUseCase } from 'src/aplication/use-cases/create-payment-intent.use-cases';
import { PaymentGateway } from 'src/aplication/ports/payment.gateway';
import { StripePaymentGateway } from 'src/infraestructure/gateways/stripe-payment.gateway';

@Module({
  imports: [
    StripeModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        apiKey: configService.getOrThrow('STRIPE_API_KEY'),
        webhookConfig: {
          stripeSecrets: {
            accountTest: configService.getOrThrow('STRIPE_WEBHOOK_SECRET'),
          },
          requestBodyProperty: 'rawBody',
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [SubscriptionController],
  providers: [
    CreatePaymentIntentUseCase,
    {
      provide: PaymentGateway,
      useClass: StripePaymentGateway
    }
  ],
})
export class SubscriptionModule {}
