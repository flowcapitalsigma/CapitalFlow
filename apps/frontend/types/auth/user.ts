export enum UserRole {
  CUSTOMER = 'customer',
  ADMIN = 'admin',
  SUPPORT = 'support'
}

export interface User {
  id?: string | null;
  email?: string | null;
  phone?: string | null;
  password_hash?: string | null;
  full_name?: string | null;
  role: UserRole;
  whatsapp_opt_in: boolean;
  email_opt_in: boolean;
  referral_code?: string | null;
  referred_by_id?: string | null;
  created_at?: Date | null;
  updated_at?: Date | null;
}

export interface UserBase {
  email: string;
}

export interface UserCreate extends UserBase {
  password: string;
  full_name: string;
  phone: string;
  whatsapp_opt_in: boolean;
  email_opt_in: boolean;
  referred_by_code?: string | null;
}

export interface UserResponse {
  id: string;
  email: string;
  full_name: string;
  phone?: string | null;
  role: string;
  whatsapp_opt_in: boolean;
  email_opt_in: boolean;
  referral_code?: string | null;
  created_at: Date;
}