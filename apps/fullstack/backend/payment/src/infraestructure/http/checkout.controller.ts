/**
 * @fileoverview Controlador HTTP responsável por iniciar o processo de checkout de reservas.
 * Expõe o endpoint 'checkout' para receber os dados da compra e acionar o caso de uso.
 */


import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ProcessBookingCheckoutUseCase } from 'src/aplication/use-cases/process-booking-checkout.use-case';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

/**
 * @class CheckoutDto
 * @description Data Transfer Object (DTO) para a requisição de checkout.
 * Define a estrutura de dados esperada no corpo da requisição POST.
 */

class CheckoutDto {
    session_id: string;
    user_id: string;
    event_id: string;
    tickets: Array<{
        Ticket_Type_Id: string;
        Ticket_Id: string;
    }>;
}

/**
 * @class CheckoutController
 * @description Controlador para endpoints relacionados ao checkout e pagamento de reservas.
 */

@Controller()
export class CheckoutController {
    constructor(
        private readonly processBookingCheckoutUseCase: ProcessBookingCheckoutUseCase,
    ) {}

    // @UseGuards(JwtAuthGuard)
    @Post('checkout')
    async checkout(
        @Body() data: CheckoutDto,
    ): Promise<any> {
        const result = await this.processBookingCheckoutUseCase.execute({
            session_id: data.session_id,
            user_id: data.user_id,
            event_id: data.event_id,
            tickets: data.tickets
        });

        return result;
    }
}
