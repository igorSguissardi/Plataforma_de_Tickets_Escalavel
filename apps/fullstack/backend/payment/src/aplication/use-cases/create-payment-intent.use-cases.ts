/**
 * @fileoverview Classe de caso de uso para criar uma intenção de pagamento.
 * Este caso de uso abstrai a lógica de negócio de interagir com o gateway de pagamento
 * para iniciar uma transação.
 */

import { Inject, Injectable } from '@nestjs/common';
import { PaymentGateway } from '../ports/payment.gateway';
import { Payment } from 'src/domain/payment.entity';

/**
 * @class CreatePaymentIntentUseCase
 * @description Caso de uso responsável por iniciar uma intenção de pagamento.
 * Utiliza o PaymentGateway para se comunicar com o serviço de pagamento externo.
 */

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