/**
 * @fileoverview Classe de caso de uso para lidar com o evento de pagamento bem-sucedido.
 * Este caso de uso é responsável por notificar outros serviços (via FIFO/fila)
 * sobre a conclusão de um pagamento.
 */

import { Inject, Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { FifoGateway } from '../ports/fifo.gateway';

/**
 * @class HandleSuccessfulPaymentUseCase
 * @description Caso de uso que processa um evento de pagamento bem-sucedido.
 * Envia uma mensagem para uma fila FIFO com os detalhes do pagamento.
 */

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
