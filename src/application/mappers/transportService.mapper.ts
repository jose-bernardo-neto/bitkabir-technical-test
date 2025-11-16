/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
// src/application/mappers/transport-service.mapper.ts
import { Injectable } from '@nestjs/common';
import { Driver } from '../../domain/entities/driver.entity';
import { Price } from '../../domain/valueObjects/price.vo';
import { EstimatedTime } from '../../domain/valueObjects/estimatedTime.vo';
import { TransportServiceDto } from '../dtos/transportService.dto';

@Injectable()
export class TransportServiceMapper {
  toDto(
    driver: Driver,
    distance: number,
    eta: EstimatedTime,
    price: Price,
  ): TransportServiceDto {
    if (!driver.vehicle) {
      throw new Error('Driver must have a vehicle');
    }

    if (!driver.currentLocation) {
      throw new Error('Driver must have current location');
    }

    return {
      driverName: driver.name,
      rating: driver.rating,
      totalRides: driver.totalRides,
      vehicleType: driver.vehicle.type,
      vehicleBrand: driver.vehicle.brand,
      vehicleModel: driver.vehicle.model,
      vehicleColor: driver.vehicle.color,
      seats: driver.vehicle.seats,
      currentLocation: {
        lat: driver.currentLocation.latitude,
        lng: driver.currentLocation.longitude,
      },
      distanceFromOrigin: distance,
      estimatedArrivalTime: `${eta.minutes}min`,
      estimatedPrice: {
        amount: price.amount,
        currency: price.currency,
        breakdown: price.breakdown,
      },
    };
  }

  toDtoMany(
    drivers: Array<{
      driver: Driver;
      distance: number;
      eta: EstimatedTime;
      price: Price;
    }>,
  ): TransportServiceDto[] {
    return drivers.map((item) =>
      this.toDto(item.driver, item.distance, item.eta, item.price),
    );
  }
}
