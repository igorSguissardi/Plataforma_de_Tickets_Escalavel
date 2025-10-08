/**
 * @file process-booking-checkout.use-case.ts
 * @description Caso de uso responsável por processar o checkout de reservas (bookings).
 * 
 * Este módulo orquestra a criação de intents de pagamento utilizando o gateway definido,
 * com base nos dados de sessão, usuário e ingressos selecionados. 
 * 
 * Faz parte da camada de aplicação do módulo de pagamentos.
 */

import { Inject, Injectable } from '@nestjs/common';
import { PaymentGateway } from '../ports/payment.gateway';
import { Payment } from 'src/domain/payment.entity';

/**
 * @interface BookingCheckoutData
 * @description Estrutura de dados de entrada para o processo de checkout de uma reserva.
 * 
 * @property {string} session_id - Identificador único da sessão de checkout.
 * @property {string} user_id - Identificador do usuário realizando a compra.
 * @property {string} event_id - Identificador do evento associado à compra.
 * @property {Array<{ Ticket_Type_Id: string; Ticket_Id: string }>} tickets - Lista de ingressos incluídos no checkout.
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

interface BookingCheckoutResult {
    clientSecret: string;
    amount: number;
    session_id: string;
    tickets_count: number;
}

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
