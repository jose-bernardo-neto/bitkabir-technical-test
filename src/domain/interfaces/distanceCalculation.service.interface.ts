import { Location } from '../valueObjects/location.vo';

export interface IDistanceCalculationService {
  calculateDistance(from: Location, to: Location): number;

  calculateDistances(from: Location, toLocations: Location[]): number[];

  findNearest(reference: Location, locations: Location[]): Location | null;
}
