/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { Injectable, Logger } from '@nestjs/common';
import { Location } from '../../domain/valueObjects/location.vo';
import { VehicleType } from '../../domain/entities/vehicle.entity';
import { QueryFiltersDto } from '../dtos/queryFilters.dto';
import {
  TransportServiceDto,
  TransportServiceResponseDto,
} from '../dtos/transportService.dto';
import { PriceCalculatorService } from '../services/priceCalculator.service';
import { EtaCalculatorService } from '../services/etaCalculator.service';
import { DistanceFilterService } from '../services/distanceFilter.service';
import { ApplicationException } from '../../shared/exceptions/application.exception';
import { DriverPrismaRepository } from 'src/infrastructure/repositories/driver.repository';
import { Driver } from 'src/domain/entities/driver.entity';

@Injectable()
export class GetAvailableTransportsUseCase {
  private readonly logger = new Logger(GetAvailableTransportsUseCase.name);

  constructor(
    private readonly driverRepository: DriverPrismaRepository,
    private readonly priceCalculator: PriceCalculatorService,
    private readonly etaCalculator: EtaCalculatorService,
    private readonly distanceFilter: DistanceFilterService,
  ) {}

  async execute(
    filters: QueryFiltersDto,
  ): Promise<TransportServiceResponseDto> {
    const startTime = Date.now();
    this.logger.log(
      `Iniciando busca de transportes: lat=${filters.lat}, lng=${filters.lng}`,
    );

    try {
      // 1. Validar e criar objetos de domínio
      const pickupLocation = new Location(filters.lat, filters.lng);
      const destinationLocation =
        filters.destLat && filters.destLng
          ? new Location(filters.destLat, filters.destLng)
          : undefined;

      // 2. Definir parâmetros de busca
      const maxDistance = filters.maxDistance || 10; // 10km padrão
      const vehicleType = filters.vehicleType || 'ECONOMY';

      this.logger.debug(
        `Parâmetros de busca: maxDistance=${maxDistance}km, vehicleType=${vehicleType}`,
      );

      const availableDrivers = await this.driverRepository.findAvailableNearby(
        pickupLocation,
        maxDistance,
      );

      if (availableDrivers.length === 0) {
        this.logger.warn('Nenhum motorista disponível encontrado');
        return this.createEmptyResponse();
      }

      this.logger.debug(`${availableDrivers.length} motoristas encontrados`);

      const filteredDrivers = this.distanceFilter.filterAndSortByDistance(
        availableDrivers,
        pickupLocation,
        maxDistance,
      );

      const limitedDrivers = this.distanceFilter.applyLimit(
        filteredDrivers,
        filters.maxDrivers || 10,
      );

      const transportServices = await Promise.all(
        limitedDrivers.map((item) =>
          this.buildTransportServiceDto(
            item.driver,
            item.distance,
            pickupLocation,
            destinationLocation,
          ),
        ),
      );

      const validServices = transportServices.filter(
        (service): service is TransportServiceDto => service !== null,
      );

      const duration = Date.now() - startTime;
      this.logger.log(
        `Busca concluída: ${validServices.length} resultados em ${duration}ms`,
      );

      return {
        data: validServices,
        meta: {
          total: validServices.length,
          page: 1,
          limit: filters.maxDrivers || 10,
        },
      };
    } catch (error) {
      this.logger.error(
        `Erro ao buscar transportes: ${error.message}`,
        error.stack,
      );
      throw new ApplicationException(
        'Erro ao buscar transportes disponíveis',
        error,
      );
    }
  }

  private async buildTransportServiceDto(
    driver: Driver,
    distance: number,
    pickupLocation: Location,
    destinationLocation?: Location,
  ): Promise<TransportServiceDto | null> {
    try {
      // Validar se motorista tem veículo
      if (!driver.vehicle) {
        this.logger.warn(
          `Motorista ${driver.id} sem veículo cadastrado. Ignorando.`,
        );
        return null;
      }

      // Validar se motorista tem localização atual
      if (!driver.currentLocation) {
        this.logger.warn(
          `Motorista ${driver.id} sem localização atual. Ignorando.`,
        );
        return null;
      }

      // Calcular ETA
      const eta = this.etaCalculator.calculateETA(
        driver.currentLocation,
        pickupLocation,
      );

      let estimatedDuration: number | undefined;
      if (destinationLocation) {
        estimatedDuration = this.etaCalculator.calculateTripDuration(
          pickupLocation,
          destinationLocation,
        );
      }

      const price = await this.priceCalculator.calculatePrice(
        driver.vehicle.type,
        pickupLocation,
        destinationLocation,
        estimatedDuration,
      );

      return {
        driverName: driver.name,
        rating: driver.rating,
        totalRides: driver.totalRides,
        vehicleType: driver.vehicle.type,
        vehicleBrand: driver.vehicle.brand,
        vehicleModel: driver.vehicle.model,
        vehicleColor: driver.vehicle.color,
        seats: driver.vehicle.seats,
        currentLocation: {
          lat: driver.currentLocation.latitude,
          lng: driver.currentLocation.longitude,
        },
        distanceFromOrigin: distance,
        estimatedArrivalTime: `${eta.minutes}min`,
        estimatedPrice: {
          amount: price.amount,
          currency: price.currency,
          breakdown: price.breakdown,
        },
      };
    } catch (error: any) {
      this.logger.error(
        `Erro ao processar motorista ${driver.id}: ${error.message}`,
      );
      return null;
    }
  }

  private mapVehicleType(typeDto: string): VehicleType {
    const mapping: Record<string, VehicleType> = {
      ECONOMY: VehicleType.ECONOMY,
      COMFORT: VehicleType.COMFORT,
      PREMIUM: VehicleType.PREMIUM,
      XL: VehicleType.XL,
      BIKE: VehicleType.BIKE,
    };

    return mapping[typeDto] || VehicleType.ECONOMY;
  }

  private createEmptyResponse(): TransportServiceResponseDto {
    return {
      data: [],
      meta: {
        total: 0,
        page: 1,
        limit: 0,
      },
    };
  }
}
