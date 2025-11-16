/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtService } from '@nestjs/jwt';
import { LoginDto, TokenResponseDto } from '../../../application/dtos/auth.dto';

@ApiTags('Authentication')
@Controller('api/v1/auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private readonly jwtService: JwtService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Autenticar serviço',
    description: 'Gera token JWT para autenticação da API',
  })
  @ApiResponse({
    status: 200,
    description: 'Token gerado com sucesso',
    type: TokenResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Credenciais inválidas',
  })
  login(@Body() loginDto: LoginDto): TokenResponseDto {
    this.logger.log(`Tentativa de login: ${loginDto.clientId}`);

    // Validação simplificada - Em produção, validar contra banco de dados
    const validClients = [
      { clientId: 'tudkabir-service', clientSecret: 'secret123' },
      { clientId: 'txkabir-service', clientSecret: 'secret456' },
    ];

    const client = validClients.find(
      (c) =>
        c.clientId === loginDto.clientId &&
        c.clientSecret === loginDto.clientSecret,
    );

    if (!client) {
      this.logger.warn(`Login falhou para: ${loginDto.clientId}`);
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const payload = {
      sub: client.clientId,
      role: 'service',
      permissions: ['read:transports', 'read:drivers'],
    };

    const accessToken = this.jwtService.sign(payload, { expiresIn: '1h' });
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });

    this.logger.log(`Login bem-sucedido: ${loginDto.clientId}`);

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: 3600,
    };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Renovar token',
    description: 'Gera novo token usando refresh token',
  })
  @ApiResponse({
    status: 200,
    description: 'Token renovado com sucesso',
    type: TokenResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Refresh token inválido',
  })
  refresh(@Body('refreshToken') refreshToken: string): TokenResponseDto {
    try {
      const payload = this.jwtService.verify(refreshToken);

      const newPayload = {
        sub: payload.sub,
        role: payload.role,
        permissions: payload.permissions,
      };

      const accessToken = this.jwtService.sign(newPayload, { expiresIn: '1h' });
      const newRefreshToken = this.jwtService.sign(newPayload, {
        expiresIn: '7d',
      });

      this.logger.log(`Token renovado: ${payload.sub}`);

      return {
        accessToken,
        refreshToken: newRefreshToken,
        tokenType: 'Bearer',
        expiresIn: 3600,
      };
    } catch (e) {
      this.logger.warn('Falha ao renovar token');
      throw new UnauthorizedException(
        'Refresh token inválido ou expirado: ' + e.message,
      );
    }
  }
}
