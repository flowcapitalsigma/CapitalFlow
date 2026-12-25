export interface CouponResponse {
  id: string;
  code: string;
  type: string;
  value: number;
  min_order_amount?: number | null;
  expires_at?: Date | null;
}

export interface CouponValidate {
  code: string;
}