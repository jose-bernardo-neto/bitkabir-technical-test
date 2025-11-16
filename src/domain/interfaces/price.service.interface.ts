import { Price } from '../valueObjects/price.vo';
import { VehicleType } from '../entities/vehicle.entity';
import { Location } from '../valueObjects/location.vo';

export interface IPricingService {
  calculateRidePrice(
    vehicleType: VehicleType,
    distance: number,
    duration: number,
  ): Promise<Price>;

  calculateSurgePrice(basePrice: Price, demandMultiplier: number): Price;
}
