import { VehicleType } from './vehicle.entity';
import { DomainException } from '../../shared/exceptions/domain.exception';

export class PriceRule {
  public createdAt?: Date;
  public updatedAt?: Date;

  constructor(
    public readonly id: string,
    public readonly vehicleType: VehicleType,
    public readonly basePrice: number,
    public readonly pricePerKm: number,
    public readonly pricePerMin: number,
    public readonly minimumPrice: number,
    public readonly isActive: boolean,
  ) {
    this.validate();
  }

  private validate(): void {
    if (this.basePrice < 0) {
      throw new DomainException('Preço base não pode ser negativo');
    }

    if (this.pricePerKm < 0) {
      throw new DomainException('Preço por km não pode ser negativo');
    }

    if (this.pricePerMin < 0) {
      throw new DomainException('Preço por minuto não pode ser negativo');
    }

    if (this.minimumPrice < 0) {
      throw new DomainException('Preço mínimo não pode ser negativo');
    }

    if (this.minimumPrice < this.basePrice) {
      throw new DomainException(
        'Preço mínimo não pode ser menor que o preço base',
      );
    }
  }

  calculatePrice(distanceKm: number, durationMin: number): number {
    const calculatedPrice =
      this.basePrice +
      distanceKm * this.pricePerKm +
      durationMin * this.pricePerMin;

    return Math.max(calculatedPrice, this.minimumPrice);
  }

  isValidForUse(): boolean {
    return this.isActive;
  }
}
