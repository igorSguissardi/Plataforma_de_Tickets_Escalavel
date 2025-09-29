import { Module } from '@nestjs/common';
import { SubscriptionController } from 'src/infraestructure/http/subscription.controller';
import { CheckoutController } from 'src/infraestructure/http/checkout.controller';
import { StripeModule } from '@golevelup/nestjs-stripe';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CreatePaymentIntentUseCase } from 'src/aplication/use-cases/create-payment-intent.use-cases';
import { ProcessBookingCheckoutUseCase } from 'src/aplication/use-cases/process-booking-checkout.use-case';
import { PaymentGateway } from 'src/aplication/ports/payment.gateway';
import { StripePaymentGateway } from 'src/infraestructure/gateways/stripe-payment.gateway';
import { HandleSuccessfulPaymentUseCase } from 'src/aplication/use-cases/handler-succes-use-cases';
import { SqsModule } from 'src/sqs.module';
import { SubscriptionWebhookHandler } from 'src/infraestructure/gateways/stripe-webhook.gateway';

@Module({
  imports: [
    SqsModule,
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
  controllers: [SubscriptionController, CheckoutController],
  providers: [
    CreatePaymentIntentUseCase,
    ProcessBookingCheckoutUseCase,
    HandleSuccessfulPaymentUseCase,
    SubscriptionWebhookHandler,
    {
      provide: PaymentGateway,
      useClass: StripePaymentGateway,
    },
  ],
})
export class SubscriptionModule {}
