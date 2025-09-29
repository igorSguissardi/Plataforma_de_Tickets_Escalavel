import { Inject, Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { FifoGateway } from '../ports/fifo.gateway';

@Injectable()
export class HandleSuccessfulPaymentUseCase {
  constructor(
    @Inject(FifoGateway)
    private readonly fifoGateway: FifoGateway,
  ) {}

  async execute(paymentIntent: Stripe.PaymentIntent): Promise<void> {
    try {
      await this.fifoGateway.postMessage(paymentIntent.id, {
        customerId: paymentIntent.customer,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        receiptEmail: paymentIntent.receipt_email,
        createdAt: new Date().toISOString(),
      });
    } catch (error) {}
  }
}
