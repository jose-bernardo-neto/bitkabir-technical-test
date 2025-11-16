/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
// src/application/services/price-calculator.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { Location } from '../../domain/valueObjects/location.vo';
import { Price } from '../../domain/valueObjects/price.vo';
import { VehicleType } from '../../domain/entities/vehicle.entity';
import * as priceRuleRepositoryInterface from '../../domain/interfaces/priceRule.repository.interface';
import { PriceRulePrismaRepository } from 'src/infrastructure/repositories/priceRule.repository';

export interface PriceBreakdown {
  basePrice: number;
  distancePrice: number;
  timePrice: number;
  totalPrice: number;
}

@Injectable()
export class PriceCalculatorService {
  private readonly logger = new Logger(PriceCalculatorService.name);

  constructor(
    private readonly priceRuleRepository: PriceRulePrismaRepository,
  ) {}

  /**
   * Calcula o preço estimado de uma corrida
   * @param vehicleType Tipo de veículo
   * @param origin Localização de origem
   * @param destination Localização de destino (opcional)
   * @param estimatedDuration Duração estimada em minutos
   * @returns Objeto Price com o valor calculado
   */
  async calculatePrice(
    vehicleType: VehicleType,
    origin: Location,
    destination?: Location,
    estimatedDuration?: number,
  ): Promise<Price> {
    try {
      // Buscar regra de preço ativa para o tipo de veículo
      const priceRule =
        await this.priceRuleRepository.findActiveByVehicleType(vehicleType);

      if (!priceRule) {
        this.logger.warn(
          `Nenhuma regra de preço encontrada para ${vehicleType}. Usando valores padrão.`,
        );
        return this.getDefaultPrice(vehicleType);
      }

      let distance = 0;
      let duration = estimatedDuration || 0;

      // Calcular distância se destino for fornecido
      if (destination) {
        distance = origin.distanceTo(destination);
        // Se duração não fornecida, estimar baseado na distância
        if (!estimatedDuration) {
          duration = this.estimateDuration(distance);
        }
      }

      const breakdown = this.calculateBreakdown(
        priceRule.basePrice,
        priceRule.pricePerKm,
        priceRule.pricePerMin,
        distance,
        duration,
      );

      // Aplicar preço mínimo se necessário
      const finalPrice = Math.max(breakdown.totalPrice, priceRule.minimumPrice);

      this.logger.debug(
        `Preço calculado para ${vehicleType}: ${finalPrice} AOA (distância: ${distance}km, duração: ${duration}min)`,
      );

      return new Price(finalPrice, 'AOA', {
        basePrice: breakdown.basePrice,
        distancePrice: breakdown.distancePrice,
        timePrice: breakdown.timePrice,
      });
    } catch (error) {
      this.logger.error(
        `Erro ao calcular preço: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Calcula breakdown detalhado do preço
   */
  private calculateBreakdown(
    basePrice: number,
    pricePerKm: number,
    pricePerMin: number,
    distance: number,
    duration: number,
  ): PriceBreakdown {
    const distancePrice = distance * pricePerKm;
    const timePrice = duration * pricePerMin;
    const totalPrice = basePrice + distancePrice + timePrice;

    return {
      basePrice,
      distancePrice: Math.round(distancePrice * 100) / 100,
      timePrice: Math.round(timePrice * 100) / 100,
      totalPrice: Math.round(totalPrice * 100) / 100,
    };
  }

  /**
   * Estima duração baseado na distância
   * Assume velocidade média urbana de 30 km/h
   */
  private estimateDuration(distanceKm: number): number {
    const averageSpeedKmh = 30;
    const durationHours = distanceKm / averageSpeedKmh;
    return Math.round(durationHours * 60); // Converter para minutos
  }

  /**
   * Retorna preço padrão quando regra não existe
   */
  private getDefaultPrice(vehicleType: VehicleType): Price {
    const defaultPrices: Record<VehicleType, number> = {
      [VehicleType.ECONOMY]: 800,
      [VehicleType.COMFORT]: 1200,
      [VehicleType.PREMIUM]: 2000,
      [VehicleType.XL]: 1500,
      [VehicleType.BIKE]: 500,
    };

    return new Price(defaultPrices[vehicleType] || 1000, 'AOA');
  }
}
