import {
  Controller,
  Get,
  Query,
  UseGuards,
  HttpStatus,
  HttpCode,
  Logger,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { GetAvailableTransportsUseCase } from '../../../application/useCases/getAvailableTransports.usecase';
import {
  QueryFiltersDto,
  VehicleTypeDto,
} from '../../../application/dtos/queryFilters.dto';
import { TransportServiceResponseDto } from '../../../application/dtos/transportService.dto';
import { JwtAuthGuard } from '../guards/jwtAuth.guard';

@ApiTags('Transports')
@Controller('api/v1/transports')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TransportController {
  private readonly logger = new Logger(TransportController.name);

  constructor(
    private readonly getAvailableTransportsUseCase: GetAvailableTransportsUseCase,
  ) {}

  @Get('available')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Buscar serviços de transporte disponíveis',
    description:
      'Retorna uma lista de motoristas disponíveis próximos à localização especificada com preços e tempos estimados',
  })
  @ApiQuery({
    name: 'lat',
    required: true,
    type: Number,
    description: 'Latitude do ponto de origem',
    example: -8.8384,
  })
  @ApiQuery({
    name: 'lng',
    required: true,
    type: Number,
    description: 'Longitude do ponto de origem',
    example: 13.2344,
  })
  @ApiQuery({
    name: 'destLat',
    required: false,
    type: Number,
    description: 'Latitude do destino (opcional)',
    example: -8.85,
  })
  @ApiQuery({
    name: 'destLng',
    required: false,
    type: Number,
    description: 'Longitude do destino (opcional)',
    example: 13.25,
  })
  @ApiQuery({
    name: 'vehicleType',
    required: false,
    enum: VehicleTypeDto,
    description: 'Tipo de veículo desejado',
    example: VehicleTypeDto.COMFORT,
  })
  @ApiQuery({
    name: 'maxDistance',
    required: false,
    type: Number,
    description: 'Distância máxima do motorista em km',
    example: 5,
  })
  @ApiQuery({
    name: 'maxDrivers',
    required: false,
    type: Number,
    description: 'Número máximo de resultados',
    example: 10,
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de serviços de transporte disponíveis',
    type: TransportServiceResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Parâmetros de consulta inválidos',
  })
  @ApiResponse({
    status: 401,
    description: 'Não autorizado - Token JWT inválido ou ausente',
  })
  @ApiResponse({
    status: 500,
    description: 'Erro interno do servidor',
  })
  async getAvailableTransports(
    @Query() filters: QueryFiltersDto,
  ): Promise<TransportServiceResponseDto> {
    this.logger.log(
      `Requisição recebida para buscar transportes: ${JSON.stringify(filters)}`,
    );

    const result = await this.getAvailableTransportsUseCase.execute(filters);

    this.logger.log(`Retornando ${result.data.length} serviços de transporte`);

    return result;
  }
}
