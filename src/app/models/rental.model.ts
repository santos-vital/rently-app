import { Customer } from './customer.model';
import { Vehicle } from './vehicle.model';

export type RentalStatus = 'ACTIVE' | 'CANCELLED';

export interface Rental {
  id: number;
  vehicle: Vehicle;
  customer: Customer;
  startDate: string;
  endDate: string;
  totalValue: number;
  status: RentalStatus;
}

export interface RentalRequest {
  id: number;
  vehicleId: number;
  customerId: number;
  startDate: string;
  endDate: string;
}
