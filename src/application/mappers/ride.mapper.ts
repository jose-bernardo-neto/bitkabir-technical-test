import { Injectable } from '@nestjs/common';
import { Ride, RideStatus } from '../../domain/entities/ride.entity';
import { Location } from '../../domain/valueObjects/location.vo';

@Injectable()
export class RideMapper {
  /**
   * Converte dados brutos para entidade Ride
   */
  toDomain(raw: any): Ride {
    const origin = new Location(raw.originLat, raw.originLng);
    
    const destination = raw.destinationLat && raw.destinationLng
      ? new Location(raw.destinationLat, raw.destinationLng)
      : undefined;

    const ride = new Ride(
      raw.id,
      raw.driverId,
      origin,
      destination,
      raw.estimatedPrice,
      raw.estimatedDuration,
    );

    ride.status = raw.status as RideStatus;
    ride.finalPrice = raw.finalPrice;
    ride.distance = raw.distance;
    ride.createdAt = raw.createdAt;
    ride.updatedAt = raw.updatedAt;
    ride.startedAt = raw.startedAt;
    ride.completedAt = raw.completedAt;

    return ride;
  }

  /**
   * Converte entidade para formato de persistência
   */
  toPersistence(ride: Ride): any {
    return {
      id: ride.id,
      driverId: ride.driverId,
      status: ride.status,
      originLat: ride.origin.latitude,
      originLng: ride.origin.longitude,
      destinationLat: ride.destination?.latitude || null,
      destinationLng: ride.destination?.longitude || null,
      estimatedPrice: ride.estimatedPrice,
      finalPrice: ride.finalPrice || null,
      estimatedDuration: ride.estimatedDuration,
      distance: ride.distance || null,
      startedAt: ride.startedAt || null,
      completedAt: ride.completedAt || null,
    };
  }
}