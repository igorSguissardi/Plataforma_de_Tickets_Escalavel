/**
 * @fileoverview Implementação do gateway de pagamento utilizando o Stripe.
 * Esta classe atua como um adaptador que se comunica com a API do Stripe para
 * criar intenções de pagamento.
 */

import { Injectable } from "@nestjs/common"; 
import { InjectStripeClient } from "@golevelup/nestjs-stripe";
import Stripe from "stripe";
import { PaymentGateway } from "src/aplication/ports/payment.gateway";
import { Payment } from "src/domain/payment.entity";

/**
 * @class StripePaymentGateway
 * @implements 
 * @description Implementação concreta do PaymentGateway que utiliza a biblioteca oficial do Stripe
 * para interagir com o serviço de pagamento.
 */

@Injectable()
export class StripePaymentGateway implements PaymentGateway {
    constructor(@InjectStripeClient() private readonly stripeClient: Stripe) {}

    async createIntent(amount: number, currency: string): Promise<Payment> {
        const paymentIntent = await this.stripeClient.paymentIntents.create({
            amount,
            currency,
            payment_method_types: ['card'],
        });
        
        const payment = new Payment();
        payment.id = paymentIntent.id;
        payment.amount = paymentIntent.amount;
        payment.currency = paymentIntent.currency;
        payment.status = paymentIntent.status;
        payment.clientSecret = paymentIntent.client_secret ?? "";

        return payment;
    }
}