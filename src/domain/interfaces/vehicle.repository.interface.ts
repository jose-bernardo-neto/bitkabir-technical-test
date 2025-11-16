// src/domain/repositories/vehicle.repository.interface.ts
import { Vehicle } from '../entities/vehicle.entity';

export interface IVehicleRepository {
  findById(id: string): Promise<Vehicle | null>;

  findByPlate(plate: string): Promise<Vehicle | null>;

  findByDriverId(driverId: string): Promise<Vehicle | null>;

  save(vehicle: Vehicle): Promise<Vehicle>;

  delete(id: string): Promise<void>;
}
