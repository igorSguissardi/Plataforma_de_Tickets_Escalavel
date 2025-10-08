/**
 * @file Arquivo que contém a implementação do serviço de token JWT, que adere
 * à interface ITokenService.
 *
 * @description
 * Esta classe é responsável por gerar e validar tokens de acesso
 * para usuários que saem da fila de espera, utilizando o serviço JWT do NestJS.
 */

import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ITokenService } from "src/aplication/services/token.service";
import { ConfigService } from "@nestjs/config";

/**
 * Serviço de token JWT. Implementa a lógica de geração e verificação de tokens.
 */
@Injectable()
export class JwtTokenService implements ITokenService {
    constructor(private readonly jwtService: JwtService, private readonly configService: ConfigService){}

    /**
     * Gera um novo token JWT assinado para um payload específico.
     *
     * @param {any} payload - Os dados a serem incluídos no corpo do token (ex: userId, eventId).
     * @param {string} expiresIn - O tempo de expiração do token (ex: '15m', '1h').
     * @returns {string} O token JWT gerado.
     */
    generate(payload: any, expiresIn: string): string {
    return this.jwtService.sign(payload, { 
      secret: this.configService.get<string>('JWT_QUEUE_SECRET'), 
      expiresIn 
    });
  }
  
    /**
     * Verifica a validade de um token JWT e decodifica seu payload.
     *
     * @param {string} token - O token JWT a ser verificado.
     * @returns {Promise<any | null>} Uma Promise que resolve para o payload do token se for válido.
     * Retorna `null` se o token for inválido, expirado ou houver erro na verificação.
     */
    async verify(token: string): Promise<any> {
    try {
      return await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>('JWT_QUEUE_SECRET'),
      });
    } catch (error) {
      console.error('[DEBUG] Erro detalhado da verificação do JWT:', error.message);
      return null;
    }
  }
}