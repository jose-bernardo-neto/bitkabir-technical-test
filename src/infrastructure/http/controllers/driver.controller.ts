import {
  Controller,
  Get,
  Param,
  UseGuards,
  HttpStatus,
  HttpCode,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { GetDriverDetailsUseCase } from '../../../application/useCases/getDriverDetails.usecase';
import { JwtAuthGuard } from '../guards/jwtAuth.guard';

@ApiTags('Drivers')
@Controller('api/v1/drivers')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DriverController {
  private readonly logger = new Logger(DriverController.name);

  constructor(
    private readonly getDriverDetailsUseCase: GetDriverDetailsUseCase,
  ) {}

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Buscar detalhes de um motorista',
    description: 'Retorna informações completas de um motorista específico',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do motorista',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Detalhes do motorista',
  })
  @ApiResponse({
    status: 404,
    description: 'Motorista não encontrado',
  })
  @ApiResponse({
    status: 401,
    description: 'Não autorizado',
  })
  async getDriverDetails(@Param('id') id: string) {
    this.logger.log(`Requisição para detalhes do motorista: ${id}`);

    try {
      const driver = await this.getDriverDetailsUseCase.execute(id);
      return driver;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw error;
    }
  }
}
