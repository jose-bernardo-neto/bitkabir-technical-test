/* eslint-disable @typescript-eslint/no-unsafe-call */
// src/application/dtos/query-filters.dto.ts
import { IsNumber, IsOptional, IsEnum, IsInt, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export enum VehicleTypeDto {
  ECONOMY = 'ECONOMY',
  COMFORT = 'COMFORT',
  PREMIUM = 'PREMIUM',
  XL = 'XL',
  BIKE = 'BIKE',
}

export class QueryFiltersDto {
  @ApiProperty({
    description: 'Latitude do ponto de origem',
    example: -8.8384,
    minimum: -90,
    maximum: 90,
  })
  @IsNumber()
  @Min(-90)
  @Max(90)
  @Type(() => Number)
  lat: number;

  @ApiProperty({
    description: 'Longitude do ponto de origem',
    example: 13.2344,
    minimum: -180,
    maximum: 180,
  })
  @IsNumber()
  @Min(-180)
  @Max(180)
  @Type(() => Number)
  lng: number;

  @ApiPropertyOptional({
    description: 'Latitude do destino (opcional)',
    example: -8.85,
  })
  @IsOptional()
  @IsNumber()
  @Min(-90)
  @Max(90)
  @Type(() => Number)
  destLat?: number;

  @ApiPropertyOptional({
    description: 'Longitude do destino (opcional)',
    example: 13.25,
  })
  @IsOptional()
  @IsNumber()
  @Min(-180)
  @Max(180)
  @Type(() => Number)
  destLng?: number;

  @ApiPropertyOptional({
    description: 'Tipo de veículo desejado',
    enum: VehicleTypeDto,
    example: VehicleTypeDto.COMFORT,
  })
  @IsOptional()
  @IsEnum(VehicleTypeDto)
  vehicleType?: VehicleTypeDto;

  @ApiPropertyOptional({
    description: 'Distância máxima do motorista em km',
    example: 5,
    minimum: 1,
    maximum: 50,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(50)
  @Type(() => Number)
  maxDistance?: number;

  @ApiPropertyOptional({
    description: 'Número máximo de resultados',
    example: 10,
    minimum: 1,
    maximum: 50,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  @Type(() => Number)
  maxDrivers?: number;
}
