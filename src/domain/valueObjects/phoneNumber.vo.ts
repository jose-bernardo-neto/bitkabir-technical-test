// src/domain/value-objects/phone-number.vo.ts
import { DomainException } from '../../shared/exceptions/domain.exception';

export class PhoneNumber {
  private readonly countryCode = '+244';

  constructor(public readonly number: string) {
    this.validate();
  }

  private validate(): void {
    const cleanNumber = this.number.replace(/[\s\-()]/g, '');

    // Validar formato angolano: 9 dígitos começando com 9
    const phoneRegex = /^9\d{8}$/;

    if (!phoneRegex.test(cleanNumber)) {
      throw new DomainException(
        'Número de telefone inválido. Deve ter 9 dígitos começando com 9',
      );
    }
  }

  format(): string {
    const clean = this.number.replace(/[\s\-()]/g, '');
    return `${this.countryCode} ${clean.slice(0, 3)} ${clean.slice(3, 6)} ${clean.slice(6)}`;
  }

  getClean(): string {
    return this.number.replace(/[\s\-()]/g, '');
  }

  getInternational(): string {
    return `${this.countryCode}${this.getClean()}`;
  }

  equals(other: PhoneNumber): boolean {
    return this.getClean() === other.getClean();
  }

  toString(): string {
    return this.format();
  }
}
