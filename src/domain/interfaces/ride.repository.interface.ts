import { Ride, RideStatus } from '../entities/ride.entity';

export interface IRideRepository {
  findById(id: string): Promise<Ride | null>;

  findByDriverId(driverId: string, status?: RideStatus): Promise<Ride[]>;

  findActiveByDriverId(driverId: string): Promise<Ride[]>;

  save(ride: Ride): Promise<Ride>;

  countCompletedByDriverId(driverId: string): Promise<number>;

  findByDateRange(startDate: Date, endDate: Date): Promise<Ride[]>;

  calculateTotalRevenueByDriverId(driverId: string): Promise<number>;
}
