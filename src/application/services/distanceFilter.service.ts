// src/application/services/distance-filter.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { Location } from '../../domain/valueObjects/location.vo';
import { Driver } from '../../domain/entities/driver.entity';

export interface FilteredDriver {
  driver: Driver;
  distance: number;
}

@Injectable()
export class DistanceFilterService {
  private readonly logger = new Logger(DistanceFilterService.name);
  private readonly DEFAULT_MAX_DISTANCE_KM = 10;

  /**
   * Filtra motoristas por distância e ordena do mais próximo para o mais distante
   * @param drivers Lista de motoristas
   * @param pickupLocation Localização de coleta
   * @param maxDistanceKm Distância máxima permitida
   * @returns Lista de motoristas filtrados e ordenados com suas distâncias
   */
  filterAndSortByDistance(
    drivers: Driver[],
    pickupLocation: Location,
    maxDistanceKm?: number,
  ): FilteredDriver[] {
    const maxDistance = maxDistanceKm || this.DEFAULT_MAX_DISTANCE_KM;

    const driversWithDistance = drivers
      .map((driver) => {
        if (!driver.currentLocation) {
          return null;
        }

        const distance = driver.currentLocation.distanceTo(pickupLocation);

        return {
          driver,
          distance: Math.round(distance * 100) / 100, // Arredondar para 2 casas decimais
        };
      })
      .filter((item): item is FilteredDriver => {
        if (!item) return false;
        return item.distance <= maxDistance;
      });

    // Ordenar por distância (mais próximo primeiro)
    driversWithDistance.sort((a, b) => a.distance - b.distance);

    this.logger.debug(
      `Filtrados ${driversWithDistance.length} de ${drivers.length} motoristas dentro de ${maxDistance}km`,
    );

    return driversWithDistance;
  }

  /**
   * Aplica limite de resultados
   */
  applyLimit(
    filteredDrivers: FilteredDriver[],
    limit?: number,
  ): FilteredDriver[] {
    if (!limit) return filteredDrivers;
    return filteredDrivers.slice(0, limit);
  }

  /**
   * Calcula raio de busca dinâmico baseado na densidade esperada
   */
  calculateSearchRadius(expectedDriverCount: number): number {
    // Quanto mais motoristas esperados, menor o raio necessário
    if (expectedDriverCount >= 20) return 5;
    if (expectedDriverCount >= 10) return 10;
    if (expectedDriverCount >= 5) return 15;
    return 20; // Raio máximo
  }
}
