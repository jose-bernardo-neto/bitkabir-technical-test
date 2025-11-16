/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */

import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../database/prisma/prisma.service';
import { IDriverRepository } from '../../domain/interfaces/driverRepository.interface';
import { Driver } from '../../domain/entities/driver.entity';
import { Location } from '../../domain/valueObjects/location.vo';
import { Vehicle } from '../../domain/entities/vehicle.entity';

@Injectable()
export class DriverPrismaRepository implements IDriverRepository {
  private readonly logger = new Logger(DriverPrismaRepository.name);

  constructor(private readonly prisma: PrismaService) {}

  private toDomain(raw: any): Driver {
    const driver = new Driver(
      raw.name,
      raw.email,
      raw.phone,
      raw.rating,
      raw.totalRides ?? 0,
      raw.isAvailable ?? false,
    );

    driver.createdAt = raw.createdAt;
    driver.updatedAt = raw.updatedAt;

    const lat = raw.currentLat;
    const lng = raw.currentLng;

    if (lat != null && lng != null) {
      try {
        driver.updateLocation(new Location(Number(lat), Number(lng)));
        this.logger.debug(
          `Driver ${raw.id ?? raw.name}: location [${lat}, ${lng}]`,
        );
      } catch (error) {
        this.logger.warn(
          `Falha ao criar localização para driver ${raw.id}: ${error.message}`,
        );
      }
    } else {
      this.logger.warn(
        `Driver ${raw.id ?? raw.name} sem coordenadas: lat=${lat}, lng=${lng}`,
      );
    }

    if (raw.vehicle) {
      driver.vehicle = new Vehicle(
        raw.vehicle.id,
        driver.id,
        raw.vehicle.type,
        raw.vehicle.brand,
        raw.vehicle.model,
        raw.vehicle.year,
        raw.vehicle.plate,
        raw.vehicle.color,
        raw.vehicle.seats,
      );
    }

    return driver;
  }

  async findById(id: string): Promise<Driver | null> {
    const raw = await this.prisma.driver.findUnique({
      where: { id },
      include: { vehicle: true },
    });

    return raw ? this.toDomain(raw) : null;
  }

  async findByEmail(email: string): Promise<Driver | null> {
    const raw = await this.prisma.driver.findUnique({ where: { email } });
    return raw ? this.toDomain(raw) : null;
  }

  async findAvailableNearby(
    location: Location,
    radiusKm: number,
  ): Promise<Driver[]> {
    this.logger.debug(
      `Buscando drivers disponíveis próximos a ${location.toString()} (raio: ${radiusKm}km)`,
    );

    const drivers = await this.prisma.driver.findMany({
      where: {
        isAvailable: true,
        currentLat: { not: null },
        currentLng: { not: null },
      },
      include: {
        vehicle: true,
      },
    });

    this.logger.debug(
      `${drivers.length} drivers disponíveis encontrados no banco`,
    );

    const driversInRange = drivers.filter((d) => {
      const lat = d.currentLat;
      const lng = d.currentLng;

      if (lat == null || lng == null) {
        this.logger.warn(
          `Driver ${d.id} (${d.name}) sem coordenadas: lat=${lat}, lng=${lng}`,
        );
        return false;
      }

      try {
        const driverLocation = new Location(Number(lat), Number(lng));
        const distance = driverLocation.distanceTo(location);

        this.logger.debug(
          `Driver ${d.id} (${d.name}): ${driverLocation.toString()} -> distância: ${distance}km`,
        );

        const inRange = distance <= radiusKm;

        if (!inRange) {
          this.logger.debug(
            `Driver ${d.id} fora do raio: ${distance}km > ${radiusKm}km`,
          );
        }

        return inRange;
      } catch (error) {
        this.logger.error(
          `Erro ao calcular distância para driver ${d.id}: ${error.message}`,
        );
        return false;
      }
    });

    this.logger.debug(
      `${driversInRange.length} drivers dentro do raio de ${radiusKm}km`,
    );

    return driversInRange.map((d) => this.toDomain(d));
  }

  async findAllAvailable(): Promise<Driver[]> {
    const drivers = await this.prisma.driver.findMany({
      where: { isAvailable: true },
      include: { vehicle: true },
    });

    return drivers.map((d) => this.toDomain(d));
  }

  async save(driver: Driver): Promise<Driver> {
    const raw = await this.prisma.driver.create({
      data: {
        name: driver.name,
        email: driver.email,
        phone: driver.phone,
        rating: driver.rating,
        totalRides: driver.totalRides,
        isAvailable: driver.isAvailable,
        currentLat: driver.currentLocation?.latitude,
        currentLng: driver.currentLocation?.longitude,
        lastLocationUpdate: driver.lastLocationUpdate ?? null,
      },
    });

    return this.toDomain(raw);
  }

  async updateLocation(id: string, location: Location): Promise<void> {
    await this.prisma.driver.update({
      where: { id },
      data: {
        currentLat: location.latitude,
        currentLng: location.longitude,
        lastLocationUpdate: new Date(),
      },
    });
  }

  async updateAvailability(id: string, isAvailable: boolean): Promise<void> {
    await this.prisma.driver.update({
      where: { id },
      data: { isAvailable },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.driver.delete({ where: { id } });
  }

  async countAvailableInArea(
    location: Location,
    radiusKm: number,
  ): Promise<number> {
    const drivers = await this.findAvailableNearby(location, radiusKm);
    return drivers.length;
  }

  async findByMinimumRating(rating: number): Promise<Driver[]> {
    const drivers = await this.prisma.driver.findMany({
      where: { rating: { gte: rating } },
      include: { vehicle: true },
    });
    return drivers.map((d) => this.toDomain(d));
  }
}
