export type VehicleType = 'CAR' | 'TRUCK' | 'BUS' | 'MOTORCYCLE' | 'BICYCLE' | 'PEDESTRIAN';

export interface CountryTraffic {
  country: string;
  countryCode: string;
  count: number;
}

export interface VehicleTypeTraffic {
  vehicleType: VehicleType;
  count: number;
}

export interface NewDetectionInput {
  country: string;
  countryCode: string;
  city?: string;
  vehicleType: VehicleType;
  speedKph?: number;
  confidence: number;
}

export const VEHICLE_TYPES: VehicleType[] = [
  'CAR',
  'TRUCK',
  'BUS',
  'MOTORCYCLE',
  'BICYCLE',
  'PEDESTRIAN',
];
