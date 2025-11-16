import { DomainException } from '../../shared/exceptions/domain.exception';

export interface PriceBreakdown {
  basePrice: number;
  distancePrice: number;
  timePrice: number;
}

export class Price {
  constructor(
    public readonly amount: number,
    public readonly currency: string,
    public readonly breakdown?: PriceBreakdown,
  ) {
    this.validate();
  }

  private validate(): void {
    if (this.amount < 0) {
      throw new DomainException('Valor do preço não pode ser negativo');
    }

    if (isNaN(this.amount)) {
      throw new DomainException('Valor do preço deve ser um número válido');
    }

    if (!this.currency || this.currency.length !== 3) {
      throw new DomainException(
        'Moeda deve ter exatamente 3 caracteres (ISO 4217)',
      );
    }

    if (this.breakdown) {
      if (
        this.breakdown.basePrice < 0 ||
        this.breakdown.distancePrice < 0 ||
        this.breakdown.timePrice < 0
      ) {
        throw new DomainException(
          'Componentes do preço não podem ser negativos',
        );
      }
    }
  }

  add(value: number): Price {
    return new Price(this.amount + value, this.currency);
  }

  subtract(value: number): Price {
    const newAmount = this.amount - value;
    if (newAmount < 0) {
      throw new DomainException('Resultado da subtração não pode ser negativo');
    }
    return new Price(newAmount, this.currency);
  }

  applyDiscount(percentage: number): Price {
    if (percentage < 0 || percentage > 100) {
      throw new DomainException('Desconto deve estar entre 0 e 100');
    }

    const discountAmount = (this.amount * percentage) / 100;
    return new Price(this.amount - discountAmount, this.currency);
  }

  isGreaterThan(other: Price): boolean {
    this.ensureSameCurrency(other);
    return this.amount > other.amount;
  }

  isLessThan(other: Price): boolean {
    this.ensureSameCurrency(other);
    return this.amount < other.amount;
  }

  equals(other: Price): boolean {
    return this.amount === other.amount && this.currency === other.currency;
  }

  private ensureSameCurrency(other: Price): void {
    if (this.currency !== other.currency) {
      throw new DomainException(
        `Não é possível comparar preços em moedas diferentes: ${this.currency} vs ${other.currency}`,
      );
    }
  }

  format(): string {
    return `${this.amount.toFixed(2)} ${this.currency}`;
  }

  round(): Price {
    return new Price(Math.round(this.amount * 100) / 100, this.currency);
  }

  toString(): string {
    return this.format();
  }
}
