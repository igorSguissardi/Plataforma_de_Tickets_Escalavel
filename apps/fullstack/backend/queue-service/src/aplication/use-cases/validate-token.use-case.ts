/**
 * @file Arquivo que contém a classe de caso de uso (Use Case) para validar
 * um token de acesso de usuário.
 *
 * @description
 * Esta classe utiliza o ITokenService para verificar a validade e decodificar
 * o payload de um token.
 */

import { Injectable, Inject } from '@nestjs/common';
import { ITokenService } from '../services/token.service';

@Injectable()
export class ValidateTokenUseCase {
  constructor(
    @Inject(ITokenService) private readonly tokenService: ITokenService,
  ) {}

   /**
   * Executa o caso de uso: valida um token de acesso.
   *
   * @param {string} token - O token JWT a ser validado e decodificado.
   * @returns {Promise<any | null>} Uma Promise que resolve para o payload do token
   * se for válido, ou `null` se for inválido ou estiver expirado.
   */
  async execute(token: string): Promise<any | null> {
    try {
      // Supondo que seu ITokenService tenha um método verify
      return await this.tokenService.verify(token); 
    } catch {
      return null;
    }
  }
}