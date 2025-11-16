import { Injectable, Logger } from '@nestjs/common';
import { Location } from '../../domain/valueObjects/location.vo';
import { EstimatedTime } from '../../domain/valueObjects/estimatedTime.vo';

@Injectable()
export class EtaCalculatorService {
  private readonly logger = new Logger(EtaCalculatorService.name);

  // Velocidades médias por contexto (km/h)
  private readonly AVERAGE_SPEEDS = {
    urban: 25,
    suburban: 40,
    highway: 60,
  };

  // Fatores de ajuste baseado em distância
  private readonly DISTANCE_FACTORS = {
    veryShort: { maxKm: 1, speed: 20 }, // Muito curto - trânsito urbano
    short: { maxKm: 5, speed: 25 }, // Curto - urbano
    medium: { maxKm: 15, speed: 35 }, // Médio - mix urbano/suburbano
    long: { maxKm: Infinity, speed: 45 }, // Longo - inclui vias rápidas
  };

  /**
   * Calcula o tempo estimado de chegada (ETA)
   * @param driverLocation Localização atual do motorista
   * @param pickupLocation Localização do ponto de coleta
   * @returns Objeto EstimatedTime com minutos estimados
   */
  calculateETA(
    driverLocation: Location,
    pickupLocation: Location,
  ): EstimatedTime {
    try {
      const distanceKm = driverLocation.distanceTo(pickupLocation);

      // Determinar velocidade baseada na distância
      const speed = this.getAverageSpeed(distanceKm);

      // Calcular tempo base
      const timeHours = distanceKm / speed;
      const timeMinutes = timeHours * 60;

      // Adicionar buffer (15% do tempo) para contingências
      const bufferMinutes = timeMinutes * 0.15;
      const totalMinutes = Math.ceil(timeMinutes + bufferMinutes);

      // Garantir mínimo de 3 minutos e máximo de 60 minutos
      const finalMinutes = Math.max(3, Math.min(totalMinutes, 60));

      this.logger.debug(
        `ETA calculado: ${finalMinutes} minutos (distância: ${distanceKm.toFixed(2)}km, velocidade: ${speed}km/h)`,
      );

      return new EstimatedTime(finalMinutes);
    } catch (error) {
      this.logger.error(`Erro ao calcular ETA: ${error.message}`, error.stack);
      // Em caso de erro, retornar estimativa padrão
      return new EstimatedTime(10);
    }
  }

  /**
   * Calcula ETA para múltiplas localizações
   */
  calculateBulkETA(
    driverLocations: Location[],
    pickupLocation: Location,
  ): EstimatedTime[] {
    return driverLocations.map((driverLocation) =>
      this.calculateETA(driverLocation, pickupLocation),
    );
  }

  /**
   * Determina velocidade média baseado na distância
   */
  private getAverageSpeed(distanceKm: number): number {
    if (distanceKm <= this.DISTANCE_FACTORS.veryShort.maxKm) {
      return this.DISTANCE_FACTORS.veryShort.speed;
    }
    if (distanceKm <= this.DISTANCE_FACTORS.short.maxKm) {
      return this.DISTANCE_FACTORS.short.speed;
    }
    if (distanceKm <= this.DISTANCE_FACTORS.medium.maxKm) {
      return this.DISTANCE_FACTORS.medium.speed;
    }
    return this.DISTANCE_FACTORS.long.speed;
  }

  /**
   * Calcula tempo de viagem estimado entre dois pontos
   * Útil para calcular duração total da corrida
   */
  calculateTripDuration(origin: Location, destination: Location): number {
    const distanceKm = origin.distanceTo(destination);
    const speed = this.getAverageSpeed(distanceKm);
    const timeHours = distanceKm / speed;
    return Math.ceil(timeHours * 60); // Retorna em minutos
  }
}