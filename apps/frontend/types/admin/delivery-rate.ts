export interface LocalDeliveryRateCreate {
  pickup_location_id: string;
  min_km: number;
  max_km: number;
  price: number;
}

export interface LocalDeliveryRateResponse extends LocalDeliveryRateCreate {
  id: string;
  active: boolean;
}