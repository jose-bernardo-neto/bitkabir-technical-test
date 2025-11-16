/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { Vehicle } from './vehicle.entity';
import { Location } from '../valueObjects/location.vo';
import { DomainException } from '../../shared/exceptions/domain.exception';

export class Driver {
  private _currentLocation?: Location;
  private _lastLocationUpdate?: Date;
  private _vehicle?: Vehicle;
  public createdAt?: Date;
  public updatedAt?: Date;
  id: string;

  constructor(
    public readonly name: string,
    public readonly email: string,
    public readonly phone: string,
    private _rating: number,
    private _totalRides: number,
    private _isAvailable: boolean,
  ) {
    this.validate();
  }

  // Getters
  get rating(): number {
    return this._rating;
  }

  get totalRides(): number {
    return this._totalRides;
  }

  get isAvailable(): boolean {
    return this._isAvailable;
  }

  get currentLocation(): Location | undefined {
    return this._currentLocation;
  }

  get lastLocationUpdate(): Date | undefined {
    return this._lastLocationUpdate;
  }

  get vehicle(): Vehicle | undefined {
    return this._vehicle;
  }

  set vehicle(vehicle: Vehicle | undefined) {
    this._vehicle = vehicle;
  }

  set lastLocationUpdate(date: Date | undefined) {
    this._lastLocationUpdate = date;
  }

  // Business Logic
  private validate(): void {
    if (!this.name || this.name.trim().length < 3) {
      throw new DomainException(
        'Nome do motorista deve ter pelo menos 3 caracteres',
      );
    }

    if (!this.email || !this.isValidEmail(this.email)) {
      throw new DomainException('Email inválido');
    }

    if (!this.phone || this.phone.length < 9) {
      throw new DomainException('Telefone inválido');
    }

    if (this._rating < 0 || this._rating > 5) {
      throw new DomainException('Rating deve estar entre 0 e 5');
    }

    if (this._totalRides < 0) {
      throw new DomainException('Total de corridas não pode ser negativo');
    }
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  updateLocation(location: Location): void {
    this._currentLocation = location;
    this._lastLocationUpdate = new Date();
  }

  setAvailability(available: boolean): void {
    this._isAvailable = available;
  }

  completeRide(newRating?: number): void {
    this._totalRides += 1;

    if (newRating !== undefined) {
      this.updateRating(newRating);
    }
  }

  private updateRating(newRating: number): void {
    if (newRating < 0 || newRating > 5) {
      throw new DomainException('Rating deve estar entre 0 e 5');
    }

    const weight = 0.1; // 10% peso para nova avaliação
    this._rating = this._rating * (1 - weight) + newRating * weight;
    this._rating = Math.round(this._rating * 10) / 10; // Arredondar para 1 casa decimal
  }

  isNearLocation(location: Location, maxDistanceKm: number): boolean {
    if (!this._currentLocation) {
      return false;
    }

    const distance = this._currentLocation.distanceTo(location);
    return distance <= maxDistanceKm;
  }

  canAcceptRide(): boolean {
    return (
      this._isAvailable &&
      this._currentLocation !== undefined &&
      this._vehicle !== undefined
    );
  }

  hasRecentLocation(): boolean {
    if (!this._lastLocationUpdate) {
      return false;
    }

    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    return this._lastLocationUpdate > fiveMinutesAgo;
  }
}
