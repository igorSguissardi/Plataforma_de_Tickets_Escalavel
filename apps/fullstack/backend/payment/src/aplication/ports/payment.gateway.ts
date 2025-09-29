import { Payment } from "../../domain/payment.entity"

export abstract class PaymentGateway {
    abstract createIntent(amount: number, currency: string): Promise<Payment>;
}