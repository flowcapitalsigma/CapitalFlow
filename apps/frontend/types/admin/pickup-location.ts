export interface PickupLocationCreate {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  is_default: boolean;
}

export interface PickupLocationResponse extends PickupLocationCreate {
  id: string;
  active: boolean;
}