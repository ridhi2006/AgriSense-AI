from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict
from enum import Enum
from datetime import datetime

# ===== PRICE RANGE MODEL =====
class PriceRange(BaseModel):
    min: float = Field(..., gt=0)
    max: float = Field(..., gt=0)

# ===== ENUMS =====
class UserRole(str, Enum):
    COMPANY = "COMPANY"
    FARMER = "FARMER"
    ADMIN = "ADMIN"
    TRUCK_OWNER = "TRUCK_OWNER"

class ApplicationStatus(str, Enum):
    PENDING = "PENDING"
    ACCEPTED = "ACCEPTED"
    REJECTED = "REJECTED"

class RequirementStatus(str, Enum):
    OPEN = "OPEN"
    CLOSED = "CLOSED"
    IN_PROGRESS = "IN_PROGRESS"

class KycStatus(str, Enum):
    NOT_SUBMITTED = "NOT_SUBMITTED"
    PENDING = "PENDING"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"

class SyndicateStatus(str, Enum):
    FORMING = "FORMING"
    ACTIVE = "ACTIVE"
    COMPLETED = "COMPLETED"

# ===== AUTH MODELS =====
class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class LoginResponse(BaseModel):
    token: str
    user_id: str
    role: UserRole
    name: str
    message: str = "Login successful"

# ===== COMPANY MODELS =====
class CompanyRegister(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    gst_number: str = Field(..., min_length=15, max_length=15)
    contact_person: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    phone: str = Field(..., pattern=r'^\d{10}$')
    location: str = Field(..., min_length=1, max_length=200)
    password: str = Field(..., min_length=6)
    # KYC Fields - Submitted at registration time
    pan_number: str = Field(..., min_length=10, max_length=10)
    bank_account: str = Field(..., min_length=6, max_length=20)
    ifsc_code: str = Field(..., min_length=11, max_length=11)
    kyc_docs: Dict[str, str] = Field(default_factory=dict)

class Company(BaseModel):
    company_id: str
    name: str
    gst_number: str
    contact_person: str
    email: str
    phone: str
    location: str
    kyc_status: KycStatus = KycStatus.NOT_SUBMITTED
    razorpay_account_id: Optional[str] = None
    created_at: datetime

class CompanyKycSubmit(BaseModel):
    gst_number: str = Field(..., min_length=15, max_length=15)
    pan_number: str = Field(..., min_length=10, max_length=10)
    bank_account: str = Field(..., min_length=6, max_length=20)
    ifsc_code: str = Field(..., min_length=11, max_length=11)
    kyc_docs: Dict[str, str] = Field(default_factory=dict)

class PostRequirement(BaseModel):
    commodity: str = Field(..., min_length=1)
    quantity_required: float = Field(..., gt=0)
    quality_spec: Optional[str] = None
    required_by_date: str  # Format: YYYY-MM-DD
    pickup_location: str
    price_range: Optional[PriceRange] = None
    special_instructions: Optional[str] = None

class AdminRegister(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    phone: str = Field(..., pattern=r'^\d{10}$')
    employee_id: str = Field(..., min_length=1, max_length=50)
    department: str = Field(..., min_length=1, max_length=100)
    password: str = Field(..., min_length=6)

class Admin(BaseModel):
    admin_id: str
    name: str
    email: str
    phone: str
    employee_id: str
    department: str
    created_at: datetime

class Requirement(BaseModel):
    requirement_id: str
    company_id: str
    commodity: str
    quantity_required: float
    quality_spec: Optional[str]
    required_by_date: str
    pickup_location: str
    price_range: Optional[PriceRange]
    special_instructions: Optional[str]
    status: RequirementStatus
    created_at: datetime

# ===== FARMER MODELS =====
class FarmerRegister(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    land_acre: float = Field(..., gt=0)
    crop_type: str = Field(..., min_length=1)
    expected_production: float = Field(..., gt=0)
    harvest_date: str  # Format: YYYY-MM-DD
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    storage_available: bool
    email: EmailStr
    phone: str = Field(..., pattern=r'^\d{10}$')
    password: str = Field(..., min_length=6)

class Farmer(BaseModel):
    farmer_id: str
    name: str
    land_acre: float
    crop_type: str
    expected_production: float
    harvest_date: str
    latitude: float
    longitude: float
    storage_available: bool
    email: str
    phone: str
    created_at: datetime

class FarmerApplication(BaseModel):
    application_id: str
    requirement_id: str
    farmer_id: str
    quantity_offered: float
    harvest_date: str
    status: ApplicationStatus
    created_at: datetime

class ApplyToRequirement(BaseModel):
    requirement_id: str
    quantity_offered: float = Field(..., gt=0)
    harvest_date: str
    phone_number: str = Field(..., pattern=r'^\d{10}$')
    accept_terms: bool = True

class PaymentOrderRequest(BaseModel):
    requirement_id: str
    amount: float = Field(..., gt=0)

class PaymentVerifyRequest(BaseModel):
    order_id: str
    payment_id: str
    signature: str
    amount: float = Field(..., gt=0)

# ===== ADVANCE PAYMENT MODELS =====
class AdvancePaymentOrderRequest(BaseModel):
    application_id: str
    total_amount: float = Field(..., gt=0)

class AdvancePaymentVerifyRequest(BaseModel):
    application_id: str
    order_id: str
    payment_id: str
    signature: str

class FinalPaymentOrderRequest(BaseModel):
    application_id: str
    total_amount: float = Field(..., gt=0)

class FinalPaymentVerifyRequest(BaseModel):
    application_id: str
    order_id: str
    payment_id: str
    signature: str

class PaymentStatus(str, Enum):
    NOT_STARTED = "NOT_STARTED"
    ADVANCE_PENDING = "ADVANCE_PENDING"
    ADVANCE_PAID = "ADVANCE_PAID"
    FINAL_PENDING = "FINAL_PENDING"
    COMPLETED = "COMPLETED"

# ===== SYNDICAT MODEL =====
class GroupMember(BaseModel):
    farmer_id: str
    name: str
    quantity: float
    location: str
    latitude: float
    longitude: float

class SyndicateGroup(BaseModel):
    group_id: str
    commodity: str
    destination: str
    total_quantity: float
    pickup_date: str
    status: SyndicateStatus
    members: List[GroupMember]
    created_at: datetime

# ===== TRUCK MODELS =====
class TruckRegister(BaseModel):
    driver_name: str = Field(..., min_length=1, max_length=100)
    truck_capacity: float = Field(..., gt=0)
    availability_date: str  # Format: YYYY-MM-DD
    route_preference: str
    email: EmailStr
    phone: str = Field(..., pattern=r'^\d{10}$')
    password: str = Field(..., min_length=6)

class Truck(BaseModel):
    truck_id: str
    driver_name: str
    truck_capacity: float
    availability_date: str
    route_preference: str
    email: str
    phone: str
    status: str  # AVAILABLE, ASSIGNED, COMPLETED
    created_at: datetime

# ===== LOGISTICS MODELS =====
class LogisticsOrder(BaseModel):
    logistics_id: str
    group_id: str
    truck_id: str
    total_cost: float
    pickup_route: str
    tracking_status: str
    created_at: datetime
    updated_at: datetime

# ===== NOTIFICATION MODELS =====
class Notification(BaseModel):
    notification_id: str
    user_id: str
    user_role: UserRole
    title: str
    message: str
    notification_type: str  # requirement, application, approval, grouping, logistics
    related_id: str  # requirement_id, application_id, group_id, etc
    read: bool
    created_at: datetime

# ===== RESPONSE MODELS =====
class SuccessResponse(BaseModel):
    success: bool
    message: str
    data: Optional[dict] = None

class ErrorResponse(BaseModel):
    success: bool
    error: str
    details: Optional[str] = None