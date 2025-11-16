/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { ApplicationException } from '../../shared/exceptions/application.exception';
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { DriverPrismaRepository } from 'src/infrastructure/repositories/driver.repository';

export interface DriverDetailsDto {
  id: string;
  name: string;
  email: string;
  phone: string;
  rating: number;
  totalRides: number;
  isAvailable: boolean;
  currentLocation?: {
    lat: number;
    lng: number;
    lastUpdate: Date;
  };
  vehicle?: {
    type: string;
    brand: string;
    model: string;
    year: number;
    plate: string;
    color: string;
    seats: number;
  };
  statistics: {
    averageRating: number;
    completedRides: number;
    cancellationRate: number;
  };
}

@Injectable()
export class GetDriverDetailsUseCase {
  private readonly logger = new Logger(GetDriverDetailsUseCase.name);

  constructor(private readonly driverRepository: DriverPrismaRepository) {}

  async execute(driverId: string): Promise<DriverDetailsDto> {
    this.logger.log(`Buscando detalhes do motorista: ${driverId}`);

    try {
      const driver = await this.driverRepository.findById(driverId);

      if (!driver) {
        throw new NotFoundException(
          `Motorista com ID ${driverId} não encontrado`,
        );
      }

      return {
        id: driver.id,
        name: driver.name,
        email: driver.email,
        phone: driver.phone,
        rating: driver.rating,
        totalRides: driver.totalRides,
        isAvailable: driver.isAvailable,
        currentLocation: driver.currentLocation
          ? {
              lat: driver.currentLocation.latitude,
              lng: driver.currentLocation.longitude,
              lastUpdate: driver.lastLocationUpdate!,
            }
          : undefined,
        vehicle: driver.vehicle
          ? {
              type: driver.vehicle.type,
              brand: driver.vehicle.brand,
              model: driver.vehicle.model,
              year: driver.vehicle.year,
              plate: driver.vehicle.plate,
              color: driver.vehicle.color,
              seats: driver.vehicle.seats,
            }
          : undefined,
        statistics: {
          averageRating: driver.rating,
          completedRides: driver.totalRides,
          cancellationRate: 0,
        },
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(
        `Erro ao buscar detalhes do motorista: ${error.message}`,
        error.stack,
      );
      throw new ApplicationException(
        'Erro ao buscar detalhes do motorista',
        error,
      );
    }
  }
}
