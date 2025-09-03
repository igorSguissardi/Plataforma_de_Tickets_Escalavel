import { Inject, Injectable } from '@nestjs/common';
import { PaymentGateway } from '../ports/payment.gateway';
import { Payment } from 'src/domain/payment.entity';

@Injectable()
export class CreatePaymentIntentUseCase {
    constructor(
        @Inject(PaymentGateway)
        private readonly paymentGateway: PaymentGateway
    ){}

    async execute(amount: number, currency: string): Promise<Payment> {
        return this.paymentGateway.createIntent(amount, currency);
    }
}