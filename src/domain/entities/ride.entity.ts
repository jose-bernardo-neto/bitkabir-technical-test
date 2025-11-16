// src/domain/entities/ride.entity.ts
import { Location } from '../valueObjects/location.vo';
import { DomainException } from '../../shared/exceptions/domain.exception';

export enum RideStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export class Ride {
  private _status: RideStatus = RideStatus.PENDING;
  private _finalPrice?: number;
  private _distance?: number;

  public createdAt?: Date;
  public updatedAt?: Date;
  public startedAt?: Date;
  public completedAt?: Date;

  constructor(
    public readonly id: string,
    public readonly driverId: string,
    public readonly origin: Location,
    public readonly destination: Location | undefined,
    public readonly estimatedPrice: number,
    public readonly estimatedDuration: number, // em minutos
  ) {
    this.validate();
  }

  // Getters
  get status(): RideStatus {
    return this._status;
  }

  set status(status: RideStatus) {
    this._status = status;
  }

  get finalPrice(): number | undefined {
    return this._finalPrice;
  }

  set finalPrice(price: number | undefined) {
    this._finalPrice = price;
  }

  get distance(): number | undefined {
    return this._distance;
  }

  set distance(distance: number | undefined) {
    this._distance = distance;
  }

  private validate(): void {
    if (this.estimatedPrice < 0) {
      throw new DomainException('Preço estimado não pode ser negativo');
    }

    if (this.estimatedDuration < 0) {
      throw new DomainException('Duração estimada não pode ser negativa');
    }
  }

  /**
   * Aceita a corrida
   */
  accept(): void {
    if (this._status !== RideStatus.PENDING) {
      throw new DomainException('Apenas corridas pendentes podem ser aceitas');
    }
    this._status = RideStatus.ACCEPTED;
  }

  /**
   * Inicia a corrida
   */
  start(): void {
    if (this._status !== RideStatus.ACCEPTED) {
      throw new DomainException('Apenas corridas aceitas podem ser iniciadas');
    }
    this._status = RideStatus.IN_PROGRESS;
    this.startedAt = new Date();
  }

  /**
   * Completa a corrida
   */
  complete(finalPrice: number, distance: number): void {
    if (this._status !== RideStatus.IN_PROGRESS) {
      throw new DomainException(
        'Apenas corridas em andamento podem ser completadas',
      );
    }

    if (finalPrice < 0) {
      throw new DomainException('Preço final não pode ser negativo');
    }

    if (distance < 0) {
      throw new DomainException('Distância não pode ser negativa');
    }

    this._status = RideStatus.COMPLETED;
    this._finalPrice = finalPrice;
    this._distance = distance;
    this.completedAt = new Date();
  }

  /**
   * Cancela a corrida
   */
  cancel(): void {
    if (this._status === RideStatus.COMPLETED) {
      throw new DomainException(
        'Corridas completadas não podem ser canceladas',
      );
    }
    this._status = RideStatus.CANCELLED;
  }

  /**
   * Calcula a duração real da corrida em minutos
   */
  calculateDuration(): number | null {
    if (!this.startedAt || !this.completedAt) {
      return null;
    }

    const durationMs = this.completedAt.getTime() - this.startedAt.getTime();
    return Math.round(durationMs / (1000 * 60)); // Converter para minutos
  }

  /**
   * Verifica se a corrida está ativa
   */
  isActive(): boolean {
    return (
      this._status === RideStatus.ACCEPTED ||
      this._status === RideStatus.IN_PROGRESS
    );
  }

  /**
   * Verifica se o preço final está próximo do estimado (variação < 20%)
   */
  isPriceVariationAcceptable(): boolean {
    if (!this._finalPrice) {
      return true; // Ainda não finalizada
    }

    const variation =
      Math.abs(this._finalPrice - this.estimatedPrice) / this.estimatedPrice;
    return variation <= 0.2; // 20% de variação aceitável
  }
}
