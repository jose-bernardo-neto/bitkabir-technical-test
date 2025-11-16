import { DomainException } from '../../shared/exceptions/domain.exception';

export class EstimatedTime {
  constructor(public readonly minutes: number) {
    this.validate();
  }

  private validate(): void {
    if (this.minutes < 0) {
      throw new DomainException('Tempo estimado não pode ser negativo');
    }

    if (isNaN(this.minutes)) {
      throw new DomainException('Tempo estimado deve ser um número válido');
    }

    if (this.minutes > 1440) {
      // 24 horas
      throw new DomainException('Tempo estimado não pode exceder 24 horas');
    }
  }

  toHours(): number {
    return Math.round((this.minutes / 60) * 10) / 10;
  }

  addMinutes(minutes: number): EstimatedTime {
    return new EstimatedTime(this.minutes + minutes);
  }

  addBuffer(percentBuffer: number): EstimatedTime {
    if (percentBuffer < 0 || percentBuffer > 100) {
      throw new DomainException('Buffer deve estar entre 0 e 100');
    }

    const bufferMinutes = (this.minutes * percentBuffer) / 100;
    return new EstimatedTime(this.minutes + bufferMinutes);
  }

  isWithinRange(min: number, max: number): boolean {
    return this.minutes >= min && this.minutes <= max;
  }

  isLongerThan(other: EstimatedTime): boolean {
    return this.minutes > other.minutes;
  }

  format(): string {
    if (this.minutes < 60) {
      return `${Math.round(this.minutes)} min`;
    }

    const hours = Math.floor(this.minutes / 60);
    const mins = Math.round(this.minutes % 60);

    if (mins === 0) {
      return `${hours}h`;
    }

    return `${hours}h ${mins}min`;
  }

  toString(): string {
    return this.format();
  }
}
