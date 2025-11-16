import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma/prisma.service';
import { IVehicleRepository } from '../../domain/interfaces/vehicle.repository.interface';
import { Vehicle, VehicleType } from '../../domain/entities/vehicle.entity';

@Injectable()
export class VehiclePrismaRepository implements IVehicleRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDomain(raw: any): Vehicle {
    return new Vehicle(
      raw.id,
      raw.type as VehicleType,
      raw.brand,
      raw.model,
      raw.year,
      raw.color,
      raw.plate,
      raw.seats,
      raw.driverId,
    );
  }

  private toPersistence(vehicle: Vehicle) {
    return {
      id: vehicle.id,
      driverId: vehicle.driverId,
      type: vehicle.type,
      brand: vehicle.brand,
      model: vehicle.model,
      year: vehicle.year,
      plate: vehicle.plate,
      color: vehicle.color,
      seats: vehicle.seats,
    };
  }

  async findById(id: string): Promise<Vehicle | null> {
    const raw = await this.prisma.vehicle.findUnique({
      where: { id },
    });

    return raw ? this.toDomain(raw) : null;
  }

  async findByPlate(plate: string): Promise<Vehicle | null> {
    const raw = await this.prisma.vehicle.findUnique({
      where: { plate },
    });

    return raw ? this.toDomain(raw) : null;
  }

  async findByDriverId(driverId: string): Promise<Vehicle | null> {
    const raw = await this.prisma.vehicle.findUnique({
      where: { driverId },
    });

    return raw ? this.toDomain(raw) : null;
  }

  async save(vehicle: Vehicle): Promise<Vehicle> {
    const data = this.toPersistence(vehicle);

    const raw = await this.prisma.vehicle.upsert({
      where: { id: vehicle.id },
      create: data,
      update: {
        type: data.type,
        brand: data.brand,
        model: data.model,
        year: data.year,
        plate: data.plate,
        color: data.color,
        seats: data.seats,
      },
    });

    return this.toDomain(raw);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.vehicle.delete({
      where: { id },
    });
  }
}