// src/domain/repositories/driver.repository.interface.ts
import { Driver } from '../entities/driver.entity';
import { Location } from '../valueObjects/location.vo';
import { VehicleType } from '../entities/vehicle.entity';

export interface IDriverRepository {
  findById(id: string): Promise<Driver | null>;

  findByEmail(email: string): Promise<Driver | null>;

  findAvailableNearby(
    location: Location,
    radiusKm: number,
    vehicleType?: VehicleType,
  ): Promise<Driver[]>;

  findAllAvailable(): Promise<Driver[]>;

  save(driver: Driver): Promise<Driver>;

  updateLocation(driverId: string, location: Location): Promise<void>;

  updateAvailability(driverId: string, isAvailable: boolean): Promise<void>;

  delete(id: string): Promise<void>;

  countAvailableInArea(location: Location, radiusKm: number): Promise<number>;

  findByMinimumRating(rating: number): Promise<Driver[]>;
}
