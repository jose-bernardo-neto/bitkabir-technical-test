import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import * as driverRepositoryInterface from '../../domain/interfaces/driverRepository.interface';
import { Location } from '../../domain/valueObjects/location.vo';
import { ApplicationException } from '../../shared/exceptions/application.exception';
import { DriverPrismaRepository } from 'src/infrastructure/repositories/driver.repository';

export interface UpdateLocationDto {
  driverId: string;
  latitude: number;
  longitude: number;
}

@Injectable()
export class UpdateDriverLocationUseCase {
  private readonly logger = new Logger(UpdateDriverLocationUseCase.name);

  constructor(private readonly driverRepository: DriverPrismaRepository) {}

  async execute(data: UpdateLocationDto): Promise<void> {
    this.logger.log(`Atualizando localização do motorista: ${data.driverId}`);

    try {
      const driver = await this.driverRepository.findById(data.driverId);

      if (!driver) {
        throw new NotFoundException(
          `Motorista com ID ${data.driverId} não encontrado`,
        );
      }

      const newLocation = new Location(data.latitude, data.longitude);
      driver.updateLocation(newLocation);

      await this.driverRepository.save(driver);

      this.logger.log(
        `Localização atualizada: ${data.latitude}, ${data.longitude}`,
      );
    } catch (error) {
      this.logger.error(
        `Erro ao atualizar localização: ${error.message}`,
        error.stack,
      );
      throw new ApplicationException(
        'Erro ao atualizar localização do motorista',
        error,
      );
    }
  }
}
