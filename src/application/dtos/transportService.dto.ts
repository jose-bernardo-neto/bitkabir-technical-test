import { ApiProperty } from '@nestjs/swagger';
import { VehicleTypeDto } from './queryFilters.dto';

export class LocationDto {
  @ApiProperty({
    description: 'Latitude',
    example: -8.8384,
  })
  lat: number;

  @ApiProperty({
    description: 'Longitude',
    example: 13.2344,
  })
  lng: number;
}

export class EstimatedPriceDto {
  @ApiProperty({
    description: 'Valor estimado',
    example: 1250.0,
  })
  amount: number;

  @ApiProperty({
    description: 'Moeda',
    example: 'AOA',
  })
  currency: string;

  @ApiProperty({
    description: 'Breakdown do preço',
    example: {
      basePrice: 500,
      distancePrice: 600,
      timePrice: 150,
    },
  })
  breakdown?: {
    basePrice: number;
    distancePrice: number;
    timePrice: number;
  };
}

export class TransportServiceDto {
  // @ApiProperty({
  //   description: 'ID do motorista',
  //   example: '550e8400-e29b-41d4-a716-446655440000',
  // })
  // driverId: string;

  @ApiProperty({
    description: 'Nome do motorista',
    example: 'João Silva',
  })
  driverName: string;

  @ApiProperty({
    description: 'Avaliação do motorista',
    example: 4.8,
    minimum: 0,
    maximum: 5,
  })
  rating: number;

  @ApiProperty({
    description: 'Número total de corridas realizadas',
    example: 1250,
  })
  totalRides: number;

  @ApiProperty({
    description: 'Tipo de veículo',
    example: 'COMFORT',
    enum: VehicleTypeDto,
  })
  vehicleType: string;

  @ApiProperty({
    description: 'Marca do veículo',
    example: 'Toyota',
  })
  vehicleBrand: string;

  @ApiProperty({
    description: 'Modelo do veículo',
    example: 'Corolla',
  })
  vehicleModel: string;

  @ApiProperty({
    description: 'Cor do veículo',
    example: 'Preto',
  })
  vehicleColor: string;

  @ApiProperty({
    description: 'Número de assentos',
    example: 4,
  })
  seats: number;

  @ApiProperty({
    description: 'Localização atual do motorista',
    type: LocationDto,
  })
  currentLocation: LocationDto;

  @ApiProperty({
    description: 'Distância do ponto de origem em km',
    example: 2.5,
  })
  distanceFromOrigin: number;

  @ApiProperty({
    description: 'Tempo estimado de chegada em minutos',
    example: '8 min',
  })
  estimatedArrivalTime: string;

  @ApiProperty({
    description: 'Preço estimado da corrida',
    type: EstimatedPriceDto,
  })
  estimatedPrice: EstimatedPriceDto;
}

export class PaginationMetaDto {
  @ApiProperty({
    description: 'Total de resultados disponíveis',
    example: 15,
  })
  total: number;

  @ApiProperty({
    description: 'Página atual',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Limite por página',
    example: 10,
  })
  limit: number;
}

export class TransportServiceResponseDto {
  @ApiProperty({
    description: 'Lista de serviços de transporte disponíveis',
    type: [TransportServiceDto],
  })
  data: TransportServiceDto[];

  @ApiProperty({
    description: 'Metadados de paginação',
    type: PaginationMetaDto,
  })
  meta: PaginationMetaDto;
}
