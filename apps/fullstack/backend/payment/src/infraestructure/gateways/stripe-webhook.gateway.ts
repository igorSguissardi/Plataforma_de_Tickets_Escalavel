/**
 * @fileoverview Gateway para manipulação de eventos (webhooks) recebidos do Stripe.
 * Esta classe ouve o evento de pagamento bem-sucedido e aciona o caso de uso apropriado.
 */


import { Injectable } from "@nestjs/common";
import { StripeWebhookHandler } from "@golevelup/nestjs-stripe";
import Stripe from 'stripe';
import { HandleSuccessfulPaymentUseCase } from "src/aplication/use-cases/handler-succes-use-cases";

/**
 * @class SubscriptionWebhookHandler
 * @description Manipulador (Handler) de webhooks do Stripe, focado em eventos de pagamento.
 * Intercepta eventos como 'payment_intent.succeeded' para processamento interno.
 */

@Injectable()
export class SubscriptionWebhookHandler {

    constructor(
        private readonly handleSuccessfulUseCase: HandleSuccessfulPaymentUseCase
    ){}

    @StripeWebhookHandler('payment_intent.succeeded')
    async handlePaymentIntentSucceeded(evt: Stripe.Event){
        const paymentIntent = evt.data.object as Stripe.PaymentIntent

        await this.handleSuccessfulUseCase.execute(paymentIntent)
    }
}