import { Injectable } from '@nestjs/common';
import { Driver } from '../../domain/entities/driver.entity';
import { Vehicle } from '../../domain/entities/vehicle.entity';
import { Location } from '../../domain/valueObjects/location.vo';

@Injectable()
export class DriverMapper {
  toDomain(raw: any): Driver {
    const driver = new Driver(
      raw.id,
      raw.name,
      raw.email,
      raw.phone,
      raw.rating,
      raw.totalRides
    );

    if (raw.currentLat && raw.currentLng) {
      driver.updateLocation(new Location(raw.currentLat, raw.currentLng));
      if (raw.lastLocationUpdate) {
        driver.lastLocationUpdate = raw.lastLocationUpdate;
      }
    }

    if (raw.vehicle) {
      driver.vehicle = this.vehicleToDomain(raw.vehicle);
    }

    driver.createdAt = raw.createdAt;
    driver.updatedAt = raw.updatedAt;

    return driver;
  }

  toDomainMany(rawDrivers: any[]): Driver[] {
    return rawDrivers.map((raw) => this.toDomain(raw));
  }

  toPersistence(driver: Driver): any {
    return {
      name: driver.name,
      email: driver.email,
      phone: driver.phone,
      rating: driver.rating,
      totalRides: driver.totalRides,
      isAvailable: driver.isAvailable,
      currentLat: driver.currentLocation?.latitude || null,
      currentLng: driver.currentLocation?.longitude || null,
      lastLocationUpdate: driver.lastLocationUpdate || null,
    };
  }

  private vehicleToDomain(raw: any): Vehicle {
    return new Vehicle(
      raw.id,
      raw.driverId,
      raw.type,
      raw.brand,
      raw.model,
      raw.year,
      raw.plate,
      raw.color,
      raw.seats,
    );
  }
}
