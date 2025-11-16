import { DomainException } from '../../shared/exceptions/domain.exception';

export class Location {
  constructor(
    public readonly latitude: number,
    public readonly longitude: number,
  ) {
    this.validate();
  }

  private validate(): void {
    if (this.latitude < -90 || this.latitude > 90) {
      throw new DomainException(
        `Latitude inválida: ${this.latitude}. Deve estar entre -90 e 90`,
      );
    }

    if (this.longitude < -180 || this.longitude > 180) {
      throw new DomainException(
        `Longitude inválida: ${this.longitude}. Deve estar entre -180 e 180`,
      );
    }

    if (isNaN(this.latitude) || isNaN(this.longitude)) {
      throw new DomainException(
        'Latitude e longitude devem ser números válidos',
      );
    }
  }

  /**
   * Calcula a distância em quilômetros até outra localização
   * Usa a fórmula de Haversine
   */
  distanceTo(other: Location): number {
    const R = 6371; // Raio da Terra em km

    const lat1Rad = this.toRadians(this.latitude);
    const lat2Rad = this.toRadians(other.latitude);
    const deltaLatRad = this.toRadians(other.latitude - this.latitude);
    const deltaLngRad = this.toRadians(other.longitude - this.longitude);

    const a =
      Math.sin(deltaLatRad / 2) * Math.sin(deltaLatRad / 2) +
      Math.cos(lat1Rad) *
        Math.cos(lat2Rad) *
        Math.sin(deltaLngRad / 2) *
        Math.sin(deltaLngRad / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    const distance = R * c;

    return Math.round(distance * 100) / 100; // Arredondar para 2 casas decimais
  }

  /**
   * Verifica se está dentro de um raio de outra localização
   */
  isWithinRadius(other: Location, radiusKm: number): boolean {
    return this.distanceTo(other) <= radiusKm;
  }

  /**
   * Calcula o bearing (direção) em graus até outra localização
   */
  bearingTo(other: Location): number {
    const lat1Rad = this.toRadians(this.latitude);
    const lat2Rad = this.toRadians(other.latitude);
    const deltaLngRad = this.toRadians(other.longitude - this.longitude);

    const y = Math.sin(deltaLngRad) * Math.cos(lat2Rad);
    const x =
      Math.cos(lat1Rad) * Math.sin(lat2Rad) -
      Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(deltaLngRad);

    const bearingRad = Math.atan2(y, x);
    const bearingDeg = this.toDegrees(bearingRad);

    return (bearingDeg + 360) % 360; // Normalizar para 0-360
  }

  /**
   * Retorna direção cardinal (N, NE, E, SE, S, SW, W, NW)
   */
  getCardinalDirection(other: Location): string {
    const bearing = this.bearingTo(other);
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(bearing / 45) % 8;
    return directions[index];
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  private toDegrees(radians: number): number {
    return radians * (180 / Math.PI);
  }

  equals(other: Location): boolean {
    return (
      Math.abs(this.latitude - other.latitude) < 0.0001 &&
      Math.abs(this.longitude - other.longitude) < 0.0001
    );
  }

  toString(): string {
    return `(${this.latitude}, ${this.longitude})`;
  }

  static fromString(coordinates: string): Location {
    const parts = coordinates.replace(/[()]/g, '').split(',');

    if (parts.length !== 2) {
      throw new DomainException(
        'Formato de coordenadas inválido. Use: (lat, lng)',
      );
    }

    const lat = parseFloat(parts[0].trim());
    const lng = parseFloat(parts[1].trim());

    return new Location(lat, lng);
  }
}
