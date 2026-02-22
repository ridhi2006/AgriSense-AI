// ===== ENUMS =====
export enum UserRole {
  COMPANY = "COMPANY",
  FARMER = "FARMER",
  ADMIN = "ADMIN",
  TRUCK_OWNER = "TRUCK_OWNER",
}

export enum ApplicationStatus {
  PENDING = "PENDING",
  ACCEPTED = "ACCEPTED",
  REJECTED = "REJECTED",
}

export enum RequirementStatus {
  OPEN = "OPEN",
  CLOSED = "CLOSED",
  COMPLETED = "COMPLETED",
}

export enum KycStatus {
  NOT_SUBMITTED = "NOT_SUBMITTED",
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
}

export enum SyndicateStatus {
  FORMING = "FORMING",
  ACTIVE = "ACTIVE",
  COMPLETED = "COMPLETED",
}

// ===== USER MODELS =====
export interface Company {
  company_id: string;
  name: string;
  gst_number: string;
  contact_person: string;
  email: string;
  phone: string;
  location: string;
  kyc_status?: KycStatus;
  razorpay_account_id?: string | null;
  role: UserRole.COMPANY;
  created_at: string;
}

export interface Farmer {
  farmer_id: string;
  name: string;
  land_acre: number;
  crop_type: string;
  expected_production: number;
  harvest_date: string;
  latitude: number;
  longitude: number;
  storage_available: boolean;
  email: string;
  phone: string;
  role: UserRole.FARMER;
  created_at: string;
}

export interface TruckOwner {
  truck_id: string;
  driver_name: string;
  truck_capacity: number;
  availability_date: string;
  route_preference: string;
  email: string;
  phone: string;
  role: UserRole.TRUCK_OWNER;
  created_at: string;
}

// ===== REQUIREMENT & APPLICATION =====
export interface Requirement {
  requirement_id: string;
  company_id: string;
  commodity: string;
  quantity_required: number;
  quality_spec: string;
  required_by_date: string;
  pickup_location: string;
  price_range?: {
    min: number;
    max: number;
  } | null;
  special_instructions: string;
  status: RequirementStatus;
  created_at: string;
}

export interface Application {
  application_id: string;
  requirement_id: string;
  farmer_id: string;
  quantity_offered: number;
  harvest_date: string;
  status: ApplicationStatus;
  created_at: string;
}

export interface ApplicationWithFarmer extends Application {
  farmer_name: string;
}

// ===== SYNDICATE & GROUPING =====
export interface GroupMember {
  farmer_id: string;
  name: string;
  quantity: number;
  location: string;
  latitude: number;
  longitude: number;
}

export interface SyndicateGroup {
  group_id: string;
  requirement_id: string;
  commodity: string;
  destination: string;
  total_quantity: number;
  pickup_date: string;
  status: SyndicateStatus;
  members: GroupMember[];
  created_at: string;
}

// ===== LOGISTICS =====
export interface LogisticsOrder {
  logistics_id: string;
  group_id: string;
  truck_id: string;
  pickup_location: string;
  delivery_location: string;
  scheduled_pickup_date: string;
  status: string;
  cost: number;
  created_at: string;
}

// ===== NOTIFICATIONS =====
export interface Notification {
  notification_id: string;
  user_id: string;
  user_role: UserRole;
  title: string;
  message: string;
  notification_type: string;
  related_id: string;
  read: boolean;
  created_at: string;
}

// ===== REQUEST/RESPONSE MODELS =====
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  user_id?: string;
  company_id?: string;
  farmer_id?: string;
  admin_id?: string;
  role: UserRole;
  name?: string;
  kyc_status?: string;
  account_active?: boolean;
  warning?: string;
}

export interface CompanyRegisterRequest {
  name: string;
  gst_number: string;
  contact_person: string;
  email: string;
  phone: string;
  location: string;
  password: string;
  // KYC Fields - Required at registration
  pan_number: string;
  bank_account: string;
  ifsc_code: string;
  kyc_docs?: Record<string, string>;
}

export interface FarmerRegisterRequest {
  name: string;
  land_acre: number;
  crop_type: string;
  expected_production: number;
  harvest_date: string;
  latitude: number;
  longitude: number;
  storage_available: boolean;
  email: string;
  phone: string;
  password: string;
}

export interface TruckRegisterRequest {
  driver_name: string;
  truck_capacity: number;
  availability_date: string;
  route_preference: string;
  email: string;
  phone: string;
  password: string;
}

export interface PostRequirementRequest {
  commodity: string;
  quantity_required: number;
  quality_spec: string;
  required_by_date: string;
  pickup_location: string;
  price_range?: {
    min: number;
    max: number;
  } | null;
  special_instructions: string;
}

export interface ApplyToRequirementRequest {
  requirement_id: string;
  quantity_offered: number;
  harvest_date: string;
  phone_number: string;
}

export interface CompanyKycSubmitRequest {
  gst_number: string;
  pan_number: string;
  bank_account: string;
  ifsc_code: string;
  kyc_docs: Record<string, string>;
}

export interface CompanyKycStatusResponse {
  success: boolean;
  kyc_status: KycStatus;
  razorpay_account_id?: string | null;
  error?: string;
}

export interface PaymentOrderRequest {
  requirement_id: string;
  amount: number;
}

export interface PaymentVerifyRequest {
  order_id: string;
  payment_id: string;
  signature: string;
  amount: number;
}

export interface SuccessResponse<T = any> {
  success: true;
  message: string;
  data?: T;
  [key: string]: any;
}

export interface ErrorResponse {
  success: false;
  error: string;
}

export type ApiResponse<T = any> = SuccessResponse<T> | ErrorResponse;

// ===== AUTH CONTEXT =====
export interface AuthContextType {
  user: {
    user_id: string;
    role: UserRole;
    name: string;
    email: string;
  } | null;
  token: string | null;
  login: (email: string, password: string, role: UserRole) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}
