import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma/prisma.service';
import { IRideRepository } from '../../domain/interfaces/ride.repository.interface';
import { Ride, RideStatus } from '../../domain/entities/ride.entity';
import { Location } from '../../domain/valueObjects/location.vo';

@Injectable()
export class RidePrismaRepository implements IRideRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDomain(raw: any): Ride {
    const origin = new Location(raw.originLat, raw.originLng);

    const destination =
      raw.destinationLat && raw.destinationLng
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

  private toPersistence(ride: Ride) {
    return {
      id: ride.id,
      driverId: ride.driverId,
      status: ride.status,
      originLat: ride.origin.latitude,
      originLng: ride.origin.longitude,
      destinationLat: ride.destination?.latitude ?? null,
      destinationLng: ride.destination?.longitude ?? null,
      estimatedPrice: ride.estimatedPrice,
      finalPrice: ride.finalPrice ?? null,
      estimatedDuration: ride.estimatedDuration,
      distance: ride.distance ?? null,
      startedAt: ride.startedAt ?? null,
      completedAt: ride.completedAt ?? null,
    };
  }

  async findById(id: string): Promise<Ride | null> {
    const raw = await this.prisma.ride.findUnique({
      where: { id },
    });

    return raw ? this.toDomain(raw) : null;
  }

  async findByDriverId(
    driverId: string,
    status?: RideStatus,
  ): Promise<Ride[]> {
    const rides = await this.prisma.ride.findMany({
      where: {
        driverId,
        ...(status && { status }),
      },
      orderBy: { createdAt: 'desc' },
    });

    return rides.map((r) => this.toDomain(r));
  }

  async findActiveByDriverId(driverId: string): Promise<Ride[]> {
    const rides = await this.prisma.ride.findMany({
      where: {
        driverId,
        status: {
          in: [RideStatus.ACCEPTED, RideStatus.IN_PROGRESS],
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return rides.map((r) => this.toDomain(r));
  }

  async save(ride: Ride): Promise<Ride> {
    const data = this.toPersistence(ride);

    const raw = await this.prisma.ride.upsert({
      where: { id: ride.id },
      create: data,
      update: {
        status: data.status,
        destinationLat: data.destinationLat,
        destinationLng: data.destinationLng,
        finalPrice: data.finalPrice,
        distance: data.distance,
        startedAt: data.startedAt,
        completedAt: data.completedAt,
      },
    });

    return this.toDomain(raw);
  }

  async countCompletedByDriverId(driverId: string): Promise<number> {
    return await this.prisma.ride.count({
      where: {
        driverId,
        status: RideStatus.COMPLETED,
      },
    });
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<Ride[]> {
    const rides = await this.prisma.ride.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return rides.map((r) => this.toDomain(r));
  }

  async calculateTotalRevenueByDriverId(driverId: string): Promise<number> {
    const result = await this.prisma.ride.aggregate({
      where: {
        driverId,
        status: RideStatus.COMPLETED,
        finalPrice: { not: null },
      },
      _sum: {
        finalPrice: true,
      },
    });

    return result._sum.finalPrice ?? 0;
  }
}