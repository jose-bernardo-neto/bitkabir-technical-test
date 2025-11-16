import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma/prisma.service';
import { IPriceRuleRepository } from '../../domain/interfaces/priceRule.repository.interface';
import { PriceRule } from '../../domain/entities/priceRule.entity';
import { VehicleType } from '../../domain/entities/vehicle.entity';

@Injectable()
export class PriceRulePrismaRepository implements IPriceRuleRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDomain(raw: any): PriceRule {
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

  private toPersistence(priceRule: PriceRule) {
    return {
      id: priceRule.id,
      vehicleType: priceRule.vehicleType,
      basePrice: priceRule.basePrice,
      pricePerKm: priceRule.pricePerKm,
      pricePerMin: priceRule.pricePerMin,
      minimumPrice: priceRule.minimumPrice,
      isActive: priceRule.isActive,
    };
  }

  async findById(id: string): Promise<PriceRule | null> {
    const raw = await this.prisma.priceRule.findUnique({
      where: { id },
    });

    return raw ? this.toDomain(raw) : null;
  }

  async findActiveByVehicleType(
    vehicleType: VehicleType,
  ): Promise<PriceRule | null> {
    const raw = await this.prisma.priceRule.findFirst({
      where: {
        vehicleType,
        isActive: true,
      },
      orderBy: {
        createdAt: 'desc', // Pega a regra mais recente se houver múltiplas
      },
    });

    return raw ? this.toDomain(raw) : null;
  }

  async findAllActive(): Promise<PriceRule[]> {
    const rules = await this.prisma.priceRule.findMany({
      where: { isActive: true },
      orderBy: { vehicleType: 'asc' },
    });

    return rules.map((r) => this.toDomain(r));
  }

  async save(priceRule: PriceRule): Promise<PriceRule> {
    const data = this.toPersistence(priceRule);

    const raw = await this.prisma.priceRule.upsert({
      where: { id: priceRule.id },
      create: data,
      update: {
        basePrice: data.basePrice,
        pricePerKm: data.pricePerKm,
        pricePerMin: data.pricePerMin,
        minimumPrice: data.minimumPrice,
        isActive: data.isActive,
      },
    });

    return this.toDomain(raw);
  }

  async deactivate(id: string): Promise<void> {
    await this.prisma.priceRule.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.priceRule.delete({
      where: { id },
    });
  }
}