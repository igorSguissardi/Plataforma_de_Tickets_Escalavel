import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ProcessBookingCheckoutUseCase } from 'src/aplication/use-cases/process-booking-checkout.use-case';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

class CheckoutDto {
    session_id: string;
    user_id: string;
    event_id: string;
    tickets: Array<{
        Ticket_Type_Id: string;
        Ticket_Id: string;
    }>;
}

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
