/**
 * @file auth.module.ts
 * @description Módulo de autenticação responsável por configurar o JWT, o Passport e a estratégia de autenticação.
 * 
 * Este módulo integra os serviços de autenticação baseados em JSON Web Tokens (JWT),
 * carregando as variáveis de ambiente via `ConfigModule` e expondo os recursos necessários
 * para uso em outros módulos do sistema de pagamentos.
 */


import { Module } from '@nestjs/common';
import { JwtStrategy } from './jwt.strategy';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || "default",
        signOptions: { expiresIn: '60s' },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [JwtStrategy],
  exports: [PassportModule, JwtModule],
})
export class AuthModule {}
