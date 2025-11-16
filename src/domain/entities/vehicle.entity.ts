import { DomainException } from '../../shared/exceptions/domain.exception';

export enum VehicleType {
  ECONOMY = 'ECONOMY',
  COMFORT = 'COMFORT',
  PREMIUM = 'PREMIUM',
  XL = 'XL',
  BIKE = 'BIKE',
}

export class Vehicle {
  constructor(
    public readonly id: string,
    public readonly driverId: string,
    public readonly type: VehicleType,
    public readonly brand: string,
    public readonly model: string,
    public readonly year: number,
    public readonly plate: string,
    public readonly color: string,
    public readonly seats: number,
  ) {
    this.validate();
  }

  private validate(): void {
    if (!this.brand) {
      throw new DomainException('Marca do veículo inválida');
    }

    if (!this.model) {
      throw new DomainException('Modelo do veículo inválido');
    }

    const currentYear = new Date().getFullYear();
    if (this.year < 1900 || this.year > currentYear + 1) {
      throw new DomainException('Ano do veículo inválido');
    }

    // if (!this.plate || !this.isValidPlate(this.plate)) {
    //   throw new DomainException('Placa do veículo inválida');
    // }

    if (this.seats < 1 || this.seats > 20) {
      throw new DomainException('Número de assentos deve estar entre 1 e 20');
    }
  }

  private isValidPlate(plate: string): boolean {
    const plateRegex = /^[A-Z]{2}-\d{2}-\d{2}-[A-Z]{2}$/;
    return plateRegex.test(plate);
  }

  canAccommodatePassengers(passengerCount: number): boolean {
    return passengerCount <= this.seats;
  }

  getDescription(): string {
    return `${this.brand} ${this.model} ${this.year} - ${this.color}`;
  }

  isNew(): boolean {
    const currentYear = new Date().getFullYear();
    return currentYear - this.year <= 3;
  }
}
