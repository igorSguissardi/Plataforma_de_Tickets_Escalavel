/**
 * @fileoverview Classe de caso de uso para processar o checkout de uma reserva (booking).
 * Calcula o valor total com base nos tickets e inicia uma intenção de pagamento no gateway.
 */


import { Inject, Injectable } from '@nestjs/common';
import { PaymentGateway } from '../ports/payment.gateway';
import { Payment } from 'src/domain/payment.entity';

/**
 * @interface BookingCheckoutData
 * @description Estrutura de dados de entrada para o processamento do checkout da reserva.
 * Contém informações necessárias para calcular o valor e identificar a transação.
 */

interface BookingCheckoutData {
    session_id: string;
    user_id: string;
    event_id: string;
    tickets: Array<{
        Ticket_Type_Id: string;
        Ticket_Id: string;
    }>;
}

/**
 * @interface BookingCheckoutResult
 * @description Estrutura de dados de retorno após o processamento do checkout.
 * Contém o segredo do cliente para a conclusão do pagamento e detalhes da transação.
 */

interface BookingCheckoutResult {
    clientSecret: string;
    amount: number;
    session_id: string;
    tickets_count: number;
}

/**
 * @class ProcessBookingCheckoutUseCase
 * @description Caso de uso principal para gerenciar o fluxo de checkout de uma reserva.
 * Calcula o valor da compra e cria uma intenção de pagamento no gateway.
 */

@Injectable()
export class ProcessBookingCheckoutUseCase {
    constructor(
        @Inject(PaymentGateway)
        private readonly paymentGateway: PaymentGateway
    ) {}

    async execute(data: BookingCheckoutData): Promise<BookingCheckoutResult> {
        // Por enquanto, usando preço fixo por ticket
        // Em uma implementação real, você buscaria os preços do serviço de tickets
        const pricePerTicket = 5000; // R$ 50,00 em centavos
        const totalAmount = data.tickets.length * pricePerTicket;

        const payment = await this.paymentGateway.createIntent(totalAmount, 'brl');

        return {
            clientSecret: payment.clientSecret,
            amount: totalAmount,
            session_id: data.session_id,
            tickets_count: data.tickets.length
        };
    }

    private async calculateTicketPrices(tickets: Array<{ Ticket_Type_Id: string; Ticket_Id: string }>): Promise<number> {
        // TODO: Implementar integração com serviço de tickets para buscar preços reais
        // Por enquanto, retorna valor fixo
        return tickets.length * 5000; // R$ 50,00 por ticket
    }
}
