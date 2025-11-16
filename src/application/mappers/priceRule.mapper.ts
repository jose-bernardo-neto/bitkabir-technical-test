import { Injectable } from '@nestjs/common';
import { PriceRule } from '../../domain/entities/priceRule.entity';
import { VehicleType } from '../../domain/entities/vehicle.entity';

@Injectable()
export class PriceRuleMapper {
  /**
   * Converte dados brutos para entidade PriceRule
   */
  toDomain(raw: any): PriceRule {
    return new PriceRule(
      raw.id,
      raw.vehicleType as VehicleType,
      raw.basePrice,
      raw.pricePerKm,
      raw.pricePerMin,
      raw.minimumPrice,
      raw.isActive,
    );
  }

  /**
   * Converte array de dados brutos para array de entidades
   */
  toDomainMany(rawRules: any[]): PriceRule[] {
    return rawRules.map((raw) => this.toDomain(raw));
  }

  /**
   * Converte entidade para formato de persistência
   */
  toPersistence(rule: PriceRule): any {
    return {
      id: rule.id,
      vehicleType: rule.vehicleType,
      basePrice: rule.basePrice,
      pricePerKm: rule.pricePerKm,
      pricePerMin: rule.pricePerMin,
      minimumPrice: rule.minimumPrice,
      isActive: rule.isActive,
    };
  }
}
