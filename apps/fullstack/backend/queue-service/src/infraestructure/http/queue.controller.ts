import { Controller, Post, Body, Get, Param, UsePipes, ValidationPipe, NotFoundException } from '@nestjs/common';
import { JoinQueueUseCase } from 'src/aplication/use-cases/join-queu.use-case';
import { CheckQueueStatusUseCase } from 'src/aplication/use-cases/check-queue-status.use-case';
import { JoinQueueDto } from '../dtos/join-queue.dto';
// Vamos adicionar um caso de uso para validar o token também
import { ValidateTokenUseCase } from 'src/aplication/use-cases/validate-token.use-case';
import { ValidateTokenDto } from '../dtos/validate-token.dto';

/**
 * @fileoverview Controlador HTTP para a gestão da fila de espera.
 * Lida com as requisições para entrar na fila, verificar o status e validar tokens de acesso.
 * @module QueueController
 */

/**
 * Controlador responsável por expor endpoints REST para as operações da fila.
 * A rota base para todos os métodos é 'queue'.
 */

@Controller('queue')
export class QueueController {
  constructor(
    private readonly joinQueueUseCase: JoinQueueUseCase,
    private readonly checkQueueStatusUseCase: CheckQueueStatusUseCase,
    private readonly validateTokenUseCase: ValidateTokenUseCase,
  ) {}

 /**
   * Adiciona um usuário à fila de espera para um evento específico.
   * @param {JoinQueueDto} body - Os dados do usuário e do evento.
   * @returns {Promise<{message: string, position: number}>} Uma mensagem de sucesso e a posição inicial na fila.
   */

  @Post('join')
  @UsePipes(new ValidationPipe())
  async join(@Body() body: JoinQueueDto) {
    const result = await this.joinQueueUseCase.execute(body);
    return { 
      message: 'Você entrou na fila com sucesso.',
      position: result.position 
    };
  }

  /**
   * Verifica o status e a posição atual de um usuário na fila.
   * @param {string} eventId - O ID do evento.
   * @param {string} userId - O ID do usuário.
   * @returns {Promise<any>} O status atual do usuário na fila (posição, status de acesso, etc.).
   * @throws {NotFoundException} Se o usuário ou o evento não forem encontrados na fila.
   */

  @Get('status/:eventId/:userId')
  async getStatus(@Param('eventId') eventId: string, @Param('userId') userId: string) {
    try {
      return await this.checkQueueStatusUseCase.execute({ eventId, userId });
    } catch (error) {
      if (error instanceof NotFoundException) {
        return { message: error.message };
      }
      throw error;
    }
  }

    @Post('validate-token')
  @UsePipes(new ValidationPipe())
  async validateToken(@Body() body: ValidateTokenDto) {
    console.log('[DEBUG] Recebido pedido para validar token:', body.token);
    const payload = await this.validateTokenUseCase.execute(body.token);
    
    if (!payload) {
      console.error('[DEBUG] Validação do token FALHOU.');
      return { valid: false };
    }

    console.log('[DEBUG] Validação do token BEM-SUCEDIDA. Payload:', payload);
    return { valid: true, data: payload };
  }
}