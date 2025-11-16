// src/application/application.module.ts
import { Global, Module } from '@nestjs/common';
import { GetAvailableTransportsUseCase } from './useCases/getAvailableTransports.usecase';
import { GetDriverDetailsUseCase } from './useCases/getDriverDetails.usecase';
import { UpdateDriverLocationUseCase } from './useCases/updateDriverLocation.usecase';
import { PriceCalculatorService } from './services/priceCalculator.service';
import { EtaCalculatorService } from './services/etaCalculator.service';
import { DistanceFilterService } from './services/distanceFilter.service';
import { DriverMapper } from './mappers/driver.mapper';
import { PriceRuleMapper } from './mappers/priceRule.mapper';
import { RideMapper } from './mappers/ride.mapper';
import { TransportServiceMapper } from './mappers/transportService.mapper';
import { DriverPrismaRepository } from '../infrastructure/repositories/driver.repository';
import { PriceRulePrismaRepository } from '../infrastructure/repositories/priceRule.repository';
import { RidePrismaRepository } from '../infrastructure/repositories/ride.repository';
import { VehiclePrismaRepository } from '../infrastructure/repositories/vehicle.repository';
import { PrismaService } from '../infrastructure/database/prisma/prisma.service';

@Global()
@Module({
  providers: [
    // Prisma
    PrismaService,

    // Repositories
    DriverPrismaRepository,
    PriceRulePrismaRepository,
    RidePrismaRepository,
    VehiclePrismaRepository,

    // Use Cases
    GetAvailableTransportsUseCase,
    GetDriverDetailsUseCase,
    UpdateDriverLocationUseCase,

    // Services
    PriceCalculatorService,
    EtaCalculatorService,
    DistanceFilterService,

    // Mappers
    DriverMapper,
    PriceRuleMapper,
    RideMapper,
    TransportServiceMapper,
  ],
  exports: [
    PrismaService,
    DriverPrismaRepository,
    PriceRulePrismaRepository,
    RidePrismaRepository,
    VehiclePrismaRepository,
    GetAvailableTransportsUseCase,
    GetDriverDetailsUseCase,
    UpdateDriverLocationUseCase,
    PriceCalculatorService,
    EtaCalculatorService,
    DistanceFilterService,
    DriverMapper,
    PriceRuleMapper,
    RideMapper,
    TransportServiceMapper,
  ],
})
export class ApplicationModule {}
