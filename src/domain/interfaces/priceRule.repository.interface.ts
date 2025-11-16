import { PriceRule } from '../entities/priceRule.entity';
import { VehicleType } from '../entities/vehicle.entity';

export interface IPriceRuleRepository {
  findById(id: string): Promise<PriceRule | null>;
  findActiveByVehicleType(vehicleType: VehicleType): Promise<PriceRule | null>;
  findAllActive(): Promise<PriceRule[]>;
  save(priceRule: PriceRule): Promise<PriceRule>;
  deactivate(id: string): Promise<void>;
  delete(id: string): Promise<void>;
}
