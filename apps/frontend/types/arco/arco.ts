import { UserResponse } from '../auth/user';
import { AddressResponse } from '../address/address';

export interface ArcoRectify {
  full_name?: string | null;
  phone?: string | null;
  address_line?: string | null;
  reference?: string | null;
}

export interface ArcoOptOut {
  whatsapp_opt_in: boolean;
  email_opt_in: boolean;
}

export interface ArcoDataResponse {
  user: UserResponse;
  addresses: AddressResponse[];
  orders_count: number;
  marketing_consent: Record<string, unknown>;
}