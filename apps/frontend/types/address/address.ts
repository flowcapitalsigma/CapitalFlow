export interface AddressBase {
  full_name: string;
  phone: string;
  country: string;
  state: string;
  city: string;
  zone: string;
  address_line: string;
  reference?: string | null;
  is_default: boolean;
}

export interface AddressCreate extends AddressBase {}

export interface AddressResponse extends AddressBase {
  id: string;
  user_id?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  is_cdmx: boolean;
  created_at: Date;
}