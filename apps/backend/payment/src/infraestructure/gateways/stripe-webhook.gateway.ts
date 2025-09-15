import { Injectable } from "@nestjs/common";
import { StripeWebhookHandler } from "@golevelup/nestjs-stripe";
import Stripe from 'stripe';
import { HandleSuccessfulPaymentUseCase } from "src/aplication/use-cases/handler-succes-use-cases";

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