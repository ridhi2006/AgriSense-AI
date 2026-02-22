from flask import Flask, request, jsonify
from flask_cors import CORS
from agri_procure_models import *
import hashlib
import json
import os
import uuid
from datetime import datetime, timedelta
import math
import jwt
import razorpay
from dotenv import load_dotenv

app = Flask(__name__)

# Enhanced CORS configuration to allow all origins and methods
CORS(app, 
     resources={r"/*": {
         "origins": "*",
         "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
         "allow_headers": ["Content-Type", "Authorization"],
         "supports_credentials": True
     }})

load_dotenv()

SECRET_KEY = "agri-procure-secret-2026"
TOKEN_EXPIRY_HOURS = 24
RAZORPAY_KEY_ID = os.getenv("RAZORPAY_KEY_ID")
RAZORPAY_KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET")
RAZORPAY_COMMISSION_RATE = float(os.getenv("RAZORPAY_COMMISSION_RATE", "0.05"))

razorpay_client = None
if RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET:
    razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))

# ===== IN-MEMORY DATABASE =====
companies_db = {}
farmers_db = {}
admin_db = {}
requirements_db = {}
applications_db = {}
trucks_db = {}
syndicate_groups_db = {}
logistics_orders_db = {}
notifications_db = {}
payments_db = {}

# ===== RAZORPAY HELPERS =====
def create_razorpay_linked_account(company: dict) -> str:
    if not razorpay_client:
        raise ValueError("Razorpay client not configured")

    payload = {
        "type": "route",
        "email": company.get("email"),
        "phone": company.get("phone"),
        "legal_business_name": company.get("name"),
        "business_type": "proprietorship",
        "profile": {
            "category": "agriculture",
            "subcategory": "marketplace"
        }
    }

    account = razorpay_client.account.create(payload)
    return account.get("id")

# ===== UTILITY FUNCTIONS =====
def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def generate_token(user_id: str, role: UserRole) -> str:
    payload = {
        "user_id": user_id,
        "role": role.value,
        "exp": datetime.utcnow() + timedelta(hours=TOKEN_EXPIRY_HOURS)
    }
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")

def verify_token(token: str) -> dict:
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
    except:
        return None

def get_auth_user(request_obj) -> dict:
    auth_header = request_obj.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        return None
    token = auth_header.split(" ")[1]
    return verify_token(token)

def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Haversine formula to calculate distance in km"""
    R = 6371
    lat1_rad = math.radians(lat1)
    lat2_rad = math.radians(lat2)
    delta_lat = math.radians(lat2 - lat1)
    delta_lon = math.radians(lon2 - lon1)
    
    a = math.sin(delta_lat/2)**2 + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(delta_lon/2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
    return R * c

# ===== KYC VALIDATION FUNCTIONS =====
def validate_gst_number(gst: str) -> tuple[bool, str]:
    """Validate GST format: 15 alphanumeric characters"""
    if not gst or len(gst) != 15:
        return False, "GST must be exactly 15 characters"
    if not gst[:2].isdigit():
        return False, "GST must start with 2 digits (state code)"
    return True, "Valid"

def validate_pan_number(pan: str) -> tuple[bool, str]:
    """Validate PAN format: AAAAA9999A (5 letters, 4 digits, 1 letter)"""
    if not pan or len(pan) != 10:
        return False, "PAN must be exactly 10 characters"
    if not pan[:5].isalpha():
        return False, "First 5 characters of PAN must be letters"
    if not pan[5:9].isdigit():
        return False, "Characters 6-9 of PAN must be digits"
    if not pan[9].isalpha():
        return False, "Last character of PAN must be a letter"
    return True, "Valid"

def validate_ifsc_code(ifsc: str) -> tuple[bool, str]:
    """Validate IFSC format: 4 letters + 0 + 6 characters"""
    if not ifsc or len(ifsc) != 11:
        return False, "IFSC must be exactly 11 characters"
    if not ifsc[:4].isalpha():
        return False, "First 4 characters of IFSC must be letters (bank code)"
    if ifsc[4] != '0':
        return False, "5th character of IFSC must be 0"
    if not ifsc[5:].isalnum():
        return False, "Last 6 characters must be alphanumeric"
    return True, "Valid"

def validate_bank_account(account: str) -> tuple[bool, str]:
    """Validate bank account: 9-18 digits"""
    if not account or not account.isdigit():
        return False, "Bank account must contain only digits"
    if len(account) < 9 or len(account) > 18:
        return False, "Bank account must be 9-18 digits"
    return True, "Valid"

def create_notification(user_id: str, role: UserRole, title: str, message: str, notif_type: str, related_id: str):
    notif_id = str(uuid.uuid4())
    notification = {
        "notification_id": notif_id,
        "user_id": user_id,
        "user_role": role.value,
        "title": title,
        "message": message,
        "notification_type": notif_type,
        "related_id": related_id,
        "read": False,
        "created_at": datetime.now().isoformat()
    }
    notifications_db[notif_id] = notification
    return notification

# ===== SEED DATA =====
@app.before_request
def seed_admin():
    if "admin_seeded" not in app.config:
        admin_id = "admin_001"
        companies_db["admin_001"] = {
            "company_id": admin_id,
            "name": "Admin",
            "email": "admin@agriprocure.com",
            "password": hash_password("admin123"),
            "role": "ADMIN"
        }
        app.config["admin_seeded"] = True

# ===== COMPANY ENDPOINTS =====
@app.route("/api/company/register", methods=["POST"])
def company_register():
    try:
        data = request.json
        company_data = CompanyRegister(**data)
        
        # ===== VALIDATE KYC DETAILS AT REGISTRATION TIME =====
        gst_valid, gst_msg = validate_gst_number(company_data.gst_number)
        if not gst_valid:
            return jsonify({"success": False, "error": f"GST validation failed: {gst_msg}"}), 400
        
        pan_valid, pan_msg = validate_pan_number(company_data.pan_number)
        if not pan_valid:
            return jsonify({"success": False, "error": f"PAN validation failed: {pan_msg}"}), 400
        
        ifsc_valid, ifsc_msg = validate_ifsc_code(company_data.ifsc_code)
        if not ifsc_valid:
            return jsonify({"success": False, "error": f"IFSC validation failed: {ifsc_msg}"}), 400
        
        bank_valid, bank_msg = validate_bank_account(company_data.bank_account)
        if not bank_valid:
            return jsonify({"success": False, "error": f"Bank account validation failed: {bank_msg}"}), 400
        
        # ===== CHECK FOR DUPLICATE EMAIL =====
        for existing_company in companies_db.values():
            if existing_company.get("email") == company_data.email:
                return jsonify({"success": False, "error": "Email already registered"}), 409
        
        # ===== CREATE COMPANY WITH KYC_STATUS = PENDING =====
        company_id = str(uuid.uuid4())
        companies_db[company_id] = {
            "company_id": company_id,
            "name": company_data.name,
            "gst_number": company_data.gst_number,
            "contact_person": company_data.contact_person,
            "email": company_data.email,
            "phone": company_data.phone,
            "location": company_data.location,
            "password": hash_password(company_data.password),
            "role": "COMPANY",
            "kyc_status": "PENDING",  # <- KYC GATE: Set to PENDING, not NOT_SUBMITTED
            "pan_number": company_data.pan_number,
            "bank_account": company_data.bank_account,
            "ifsc_code": company_data.ifsc_code,
            "kyc_docs": company_data.kyc_docs,
            "razorpay_account_id": None,
            "created_at": datetime.now().isoformat()
        }
        
        # ===== GENERATE TOKEN BUT ACCOUNT IS INACTIVE =====
        token = generate_token(company_id, UserRole.COMPANY)
        
        # ===== NOTIFY ADMIN ABOUT NEW KYC SUBMISSION =====
        create_notification(
            "admin",
            UserRole.ADMIN,
            "🆕 New Company KYC Submission",
            f"{company_data.name} has registered with KYC details pending review.",
            "kyc_submission",
            company_id
        )
        
        return jsonify({
            "success": True,
            "message": "Registration successful! Your KYC details have been submitted for admin verification. You'll receive email notification once approved.",
            "token": token,
            "company_id": company_id,
            "role": "COMPANY",
            "kyc_status": "PENDING",
            "note": "Your account is currently locked. Please wait for admin approval to post requirements."
        }), 201
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/company/login", methods=["POST"])
def company_login():
    try:
        data = request.json
        email = data.get("email")
        password = data.get("password")
        
        for company_id, company in companies_db.items():
            if company.get("email") == email and company.get("role") == "COMPANY":
                if company.get("password") == hash_password(password):
                    kyc_status = company.get("kyc_status", "NOT_SUBMITTED")
                    token = generate_token(company_id, UserRole.COMPANY)
                    
                    return jsonify({
                        "success": True,
                        "message": "Login successful",
                        "token": token,
                        "user_id": company_id,
                        "role": "COMPANY",
                        "name": company.get("name"),
                        "kyc_status": kyc_status,
                        "account_active": kyc_status == "APPROVED",  # <- Account only active if KYC approved
                        "warning": None if kyc_status == "APPROVED" else f"⚠️ Your KYC status is {kyc_status}. You cannot post requirements until approved by admin."
                    }), 200
        
        return jsonify({"success": False, "error": "Invalid email or password"}), 401
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/company/kyc-submit", methods=["POST"])
def company_kyc_submit():
    try:
        auth_user = get_auth_user(request)
        if not auth_user or auth_user.get("role") != "COMPANY":
            return jsonify({"success": False, "error": "Unauthorized"}), 401

        data = request.json
        kyc_data = CompanyKycSubmit(**data)

        company = companies_db.get(auth_user["user_id"])
        if not company:
            return jsonify({"success": False, "error": "Company not found"}), 404

        company["gst_number"] = kyc_data.gst_number
        company["pan_number"] = kyc_data.pan_number
        company["bank_account"] = kyc_data.bank_account
        company["ifsc_code"] = kyc_data.ifsc_code
        company["kyc_docs"] = kyc_data.kyc_docs
        company["kyc_status"] = "PENDING"

        return jsonify({
            "success": True,
            "message": "KYC submitted successfully",
            "kyc_status": company["kyc_status"]
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/company/kyc-status", methods=["GET"])
def company_kyc_status():
    try:
        auth_user = get_auth_user(request)
        if not auth_user or auth_user.get("role") != "COMPANY":
            return jsonify({"success": False, "error": "Unauthorized"}), 401

        company = companies_db.get(auth_user["user_id"])
        if not company:
            return jsonify({"success": False, "error": "Company not found"}), 404

        return jsonify({
            "success": True,
            "kyc_status": company.get("kyc_status", "NOT_SUBMITTED"),
            "razorpay_account_id": company.get("razorpay_account_id")
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/company/post-requirement", methods=["POST"])
def post_requirement():
    try:
        auth_user = get_auth_user(request)
        if not auth_user or auth_user.get("role") != "COMPANY":
            return jsonify({"success": False, "error": "Unauthorized"}), 401

        company = companies_db.get(auth_user["user_id"])
        if not company:
            return jsonify({"success": False, "error": "Company not found"}), 404
        if company.get("kyc_status") != "APPROVED":
            return jsonify({
                "success": False,
                "error": "KYC not approved. Complete KYC to post requirements."
            }), 403
        
        data = request.json
        requirement_data = PostRequirement(**data)
        
        requirement_id = str(uuid.uuid4())
        requirements_db[requirement_id] = {
            "requirement_id": requirement_id,
            "company_id": auth_user["user_id"],
            "commodity": requirement_data.commodity,
            "quantity_required": requirement_data.quantity_required,
            "quality_spec": requirement_data.quality_spec,
            "required_by_date": requirement_data.required_by_date,
            "pickup_location": requirement_data.pickup_location,
            "price_range": requirement_data.price_range.model_dump() if requirement_data.price_range else None,
            "special_instructions": requirement_data.special_instructions,
            "status": "OPEN",
            "created_at": datetime.now().isoformat()
        }
        
        # Notify all farmers about new requirement
        for farmer_id, farmer in farmers_db.items():
            create_notification(
                farmer_id, UserRole.FARMER,
                f"New {requirement_data.commodity} requirement",
                f"Company posted {requirement_data.quantity_required} kg {requirement_data.commodity} requirement",
                "requirement",
                requirement_id
            )
        
        return jsonify({
            "success": True,
            "message": "Requirement posted successfully",
            "requirement_id": requirement_id
        }), 201
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/company/requirements", methods=["GET"])
def get_company_requirements():
    try:
        auth_user = get_auth_user(request)
        if not auth_user or auth_user.get("role") != "COMPANY":
            return jsonify({"success": False, "error": "Unauthorized"}), 401
        
        company_requirements = [
            req for req in requirements_db.values()
            if req["company_id"] == auth_user["user_id"]
        ]
        
        return jsonify({
            "success": True,
            "requirements": company_requirements
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/company/requirement/<requirement_id>/applications", methods=["GET"])
def get_requirement_applications(requirement_id):
    try:
        auth_user = get_auth_user(request)
        if not auth_user:
            return jsonify({"success": False, "error": "Unauthorized"}), 401
        
        requirement = requirements_db.get(requirement_id)
        if not requirement or requirement["company_id"] != auth_user["user_id"]:
            return jsonify({"success": False, "error": "Not found"}), 404
        
        apps = [
            {**app, "farmer_name": farmers_db[app["farmer_id"]].get("name"), "farmer_phone": app.get("phone_number")}
            for app in applications_db.values()
            if app["requirement_id"] == requirement_id
        ]
        
        return jsonify({
            "success": True,
            "applications": apps,
            "total_offered": sum(a["quantity_offered"] for a in apps),
            "requirement_quantity": requirement["quantity_required"]
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/company/application/<application_id>/accept", methods=["POST"])
def company_accept_application(application_id):
    try:
        auth_user = get_auth_user(request)
        if not auth_user or auth_user.get("role") != "COMPANY":
            return jsonify({"success": False, "error": "Unauthorized"}), 401
        
        app = applications_db.get(application_id)
        if not app:
            return jsonify({"success": False, "error": "Application not found"}), 404
        
        # Verify company owns this requirement
        requirement = requirements_db.get(app["requirement_id"])
        if not requirement or requirement["company_id"] != auth_user["user_id"]:
            return jsonify({"success": False, "error": "Unauthorized"}), 401
        
        app["status"] = "ACCEPTED"
        app["payment_status"] = "NOT_STARTED"
        
        # Notify farmer
        farmer = farmers_db.get(app["farmer_id"])
        if farmer:
            create_notification(
                app["farmer_id"], UserRole.FARMER,
                "Application Accepted! 🎉",
                f"Your application for {requirement['commodity']} has been accepted by the company. Payment will be processed soon.",
                "approval",
                application_id
            )
        
        # Return application with payment requirement info
        return jsonify({
            "success": True,
            "message": "Application accepted successfully",
            "application_id": application_id,
            "requires_payment": True,
            "payment_info": {
                "advance_percentage": 30,
                "final_percentage": 70,
                "payment_status": "NOT_STARTED"
            }
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/company/application/<application_id>/reject", methods=["POST"])
def company_reject_application(application_id):
    try:
        auth_user = get_auth_user(request)
        if not auth_user or auth_user.get("role") != "COMPANY":
            return jsonify({"success": False, "error": "Unauthorized"}), 401
        
        app = applications_db.get(application_id)
        if not app:
            return jsonify({"success": False, "error": "Application not found"}), 404
        
        # Verify company owns this requirement
        requirement = requirements_db.get(app["requirement_id"])
        if not requirement or requirement["company_id"] != auth_user["user_id"]:
            return jsonify({"success": False, "error": "Unauthorized"}), 401
        
        app["status"] = "REJECTED"
        
        # Notify farmer
        farmer = farmers_db.get(app["farmer_id"])
        if farmer:
            create_notification(
                app["farmer_id"], UserRole.FARMER,
                "Application Rejected",
                f"Your application for {requirement['commodity']} has been rejected by the company",
                "rejection",
                application_id
            )
        
        return jsonify({
            "success": True,
            "message": "Application rejected"
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

# ===== FARMER ENDPOINTS =====
@app.route("/api/farmer/register", methods=["POST"])
def farmer_register():
    try:
        data = request.json
        farmer_data = FarmerRegister(**data)
        
        farmer_id = str(uuid.uuid4())
        farmers_db[farmer_id] = {
            "farmer_id": farmer_id,
            "name": farmer_data.name,
            "land_acre": farmer_data.land_acre,
            "crop_type": farmer_data.crop_type,
            "expected_production": farmer_data.expected_production,
            "harvest_date": farmer_data.harvest_date,
            "latitude": farmer_data.latitude,
            "longitude": farmer_data.longitude,
            "storage_available": farmer_data.storage_available,
            "email": farmer_data.email,
            "phone": farmer_data.phone,
            "password": hash_password(farmer_data.password),
            "role": "FARMER",
            "created_at": datetime.now().isoformat()
        }
        
        token = generate_token(farmer_id, UserRole.FARMER)
        
        return jsonify({
            "success": True,
            "message": "Farmer registered successfully",
            "token": token,
            "farmer_id": farmer_id,
            "role": "FARMER"
        }), 201
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/farmer/login", methods=["POST"])
def farmer_login():
    try:
        data = request.json
        email = data.get("email")
        password = data.get("password")
        
        for farmer_id, farmer in farmers_db.items():
            if farmer.get("email") == email and farmer.get("role") == "FARMER":
                if farmer.get("password") == hash_password(password):
                    token = generate_token(farmer_id, UserRole.FARMER)
                    return jsonify({
                        "success": True,
                        "message": "Login successful",
                        "token": token,
                        "user_id": farmer_id,
                        "role": "FARMER",
                        "name": farmer.get("name")
                    }), 200
        
        return jsonify({"success": False, "error": "Invalid email or password"}), 401
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

# ===== ADMIN ENDPOINTS =====
@app.route("/api/admin/register", methods=["POST"])
def admin_register():
    try:
        data = request.json
        admin_data = AdminRegister(**data)
        
        # Check if email already exists
        for admin in admin_db.values():
            if admin.get("email") == admin_data.email:
                return jsonify({"success": False, "error": "Email already registered"}), 400
        
        admin_id = str(uuid.uuid4())
        admin_db[admin_id] = {
            "admin_id": admin_id,
            "name": admin_data.name,
            "email": admin_data.email,
            "phone": admin_data.phone,
            "employee_id": admin_data.employee_id,
            "department": admin_data.department,
            "password": hash_password(admin_data.password),
            "role": "ADMIN",
            "created_at": datetime.now().isoformat()
        }
        
        token = generate_token(admin_id, UserRole.ADMIN)
        
        return jsonify({
            "success": True,
            "message": "Admin registered successfully",
            "token": token,
            "admin_id": admin_id,
            "role": "ADMIN"
        }), 201
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/admin/login", methods=["POST"])
def admin_login():
    try:
        data = request.json
        email = data.get("email")
        password = data.get("password")
        
        for admin_id, admin in admin_db.items():
            if admin.get("email") == email and admin.get("role") == "ADMIN":
                if admin.get("password") == hash_password(password):
                    token = generate_token(admin_id, UserRole.ADMIN)
                    return jsonify({
                        "success": True,
                        "message": "Admin login successful",
                        "token": token,
                        "user_id": admin_id,
                        "role": "ADMIN",
                        "name": admin.get("name")
                    }), 200
        
        return jsonify({"success": False, "error": "Invalid email or password"}), 401
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/farmer/available-requirements", methods=["GET"])
def get_available_requirements():
    try:
        auth_user = get_auth_user(request)
        if not auth_user or auth_user.get("role") != "FARMER":
            return jsonify({"success": False, "error": "Unauthorized"}), 401
        
        # ===== FILTER TO SHOW ONLY APPROVED COMPANY REQUIREMENTS =====
        available_reqs = []
        for req in requirements_db.values():
            if req["status"] == "OPEN":
                # Check if the company posting this requirement has approved KYC
                company = companies_db.get(req["company_id"])
                if company and company.get("kyc_status") == "APPROVED":
                    available_reqs.append(req)
        
        return jsonify({
            "success": True,
            "requirements": available_reqs,
            "message": f"Showing {len(available_reqs)} requirements from verified companies"
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/farmer/apply-requirement", methods=["POST"])
def apply_to_requirement():
    try:
        auth_user = get_auth_user(request)
        if not auth_user or auth_user.get("role") != "FARMER":
            return jsonify({"success": False, "error": "Unauthorized"}), 401
        
        data = request.json
        apply_data = ApplyToRequirement(**data)
        
        requirement = requirements_db.get(apply_data.requirement_id)
        if not requirement:
            return jsonify({"success": False, "error": "Requirement not found"}), 404
        
        application_id = str(uuid.uuid4())
        applications_db[application_id] = {
            "application_id": application_id,
            "requirement_id": apply_data.requirement_id,
            "farmer_id": auth_user["user_id"],
            "quantity_offered": apply_data.quantity_offered,
            "harvest_date": apply_data.harvest_date,
            "phone_number": apply_data.phone_number,
            "status": "PENDING",
            "created_at": datetime.now().isoformat()
        }
        
        # Notify company
        company_id = requirement["company_id"]
        farmer = farmers_db[auth_user["user_id"]]
        create_notification(
            company_id, UserRole.COMPANY,
            f"New application for {requirement['commodity']}",
            f"{farmer['name']} applied with {apply_data.quantity_offered} {requirement['commodity']}",
            "application",
            application_id
        )
        
        return jsonify({
            "success": True,
            "message": "Application submitted successfully",
            "application_id": application_id
        }), 201
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/farmer/my-applications", methods=["GET"])
def get_farmer_applications():
    try:
        auth_user = get_auth_user(request)
        if not auth_user or auth_user.get("role") != "FARMER":
            return jsonify({"success": False, "error": "Unauthorized"}), 401
        
        apps = [
            app for app in applications_db.values()
            if app["farmer_id"] == auth_user["user_id"]
        ]
        
        return jsonify({
            "success": True,
            "applications": apps
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

# ===== PAYMENTS CONFIG (RAZORPAY) =====
@app.route("/api/payments/config", methods=["GET"])
def get_payment_config():
    """Get Razorpay configuration for frontend"""
    return jsonify({
        "success": True,
        "key_id": RAZORPAY_KEY_ID or "",
        "commission_rate": RAZORPAY_COMMISSION_RATE
    }), 200

# ===== SIMPLIFIED PAYMENT ENDPOINTS (Wrapper for advance payments) =====
@app.route("/api/payments/create-order", methods=["POST", "OPTIONS"])
def create_payment_order_simple():
    """Simplified payment endpoint - redirects to advance payment"""
    if request.method == "OPTIONS":
        return jsonify({"success": True}), 200
    
    try:
        data = request.get_json()
        requirement_id = data.get("requirement_id")
        amount = data.get("amount")
        
        if not requirement_id or not amount:
            return jsonify({"success": False, "error": "requirement_id and amount required"}), 400
        
        if not razorpay_client:
            return jsonify({"success": False, "error": "Razorpay not configured"}), 400
        
        # Create Razorpay order
        order_amount = int(amount * 100)  # Convert to paise
        razorpay_order = razorpay_client.order.create({
            "amount": order_amount,
            "currency": "INR",
            "payment_capture": 1
        })
        
        # Store payment record
        payment_id = str(uuid.uuid4())
        payments_db[payment_id] = {
            "payment_id": payment_id,
            "requirement_id": requirement_id,
            "amount": amount,
            "razorpay_order_id": razorpay_order["id"],
            "status": "CREATED",
            "created_at": datetime.now().isoformat()
        }
        
        return jsonify({
            "success": True,
            "order": razorpay_order
        }), 200
        
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/payments/verify", methods=["POST", "OPTIONS"])
def verify_payment_simple():
    """Simplified payment verification endpoint"""
    if request.method == "OPTIONS":
        return jsonify({"success": True}), 200
    
    try:
        data = request.get_json()
        order_id = data.get("order_id")
        payment_id = data.get("payment_id")
        signature = data.get("signature")
        
        if not all([order_id, payment_id, signature]):
            return jsonify({"success": False, "error": "Missing payment details"}), 400
        
        if not razorpay_client:
            return jsonify({"success": False, "error": "Razorpay not configured"}), 400
        
        # Verify signature
        params_dict = {
            "razorpay_order_id": order_id,
            "razorpay_payment_id": payment_id,
            "razorpay_signature": signature
        }
        
        razorpay_client.utility.verify_payment_signature(params_dict)
        
        # Update payment status
        for pid, payment in payments_db.items():
            if payment.get("razorpay_order_id") == order_id:
                payment["status"] = "VERIFIED"
                payment["razorpay_payment_id"] = payment_id
                payment["verified_at"] = datetime.now().isoformat()
                break
        
        return jsonify({
            "success": True,
            "message": "Payment verified successfully"
        }), 200
        
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

# NOTE: Old farmer-to-company payment endpoints removed
# This is a B2B platform where COMPANY pays FARMER, not the other way around
# Use these endpoints instead:
#   - /api/advance-payments/create-order (30% advance payment by company)
#   - /api/advance-payments/verify
#   - /api/final-payments/create-order (70% final payment by company)
#   - /api/final-payments/verify

@app.route("/api/admin/dashboard-stats", methods=["GET"])
def get_admin_stats():
    try:
        auth_user = get_auth_user(request)
        if not auth_user or auth_user.get("role") != "ADMIN":
            return jsonify({"success": False, "error": "Unauthorized"}), 401
        
        # Count companies with pending KYC
        pending_kyc_companies = [c for c in companies_db.values() if c.get("kyc_status") == "PENDING"]
        
        return jsonify({
            "success": True,
            "stats": {
                "total_requirements": len(requirements_db),
                "open_requirements": len([r for r in requirements_db.values() if r.get("status") == "OPEN"]),
                "pending_applications": len([a for a in applications_db.values() if a.get("status") == "PENDING"]),
                "total_farmers": len(farmers_db),
                "total_companies": len([c for c in companies_db.values() if c.get("role") == "COMPANY"]),
                "pending_kyc_count": len(pending_kyc_companies),
                "active_syndicates": len([s for s in syndicate_groups_db.values() if s.get("status") == "ACTIVE"])
            }
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/admin/kyc-pending", methods=["GET"])
def get_pending_kyc():
    try:
        auth_user = get_auth_user(request)
        if not auth_user or auth_user.get("role") != "ADMIN":
            return jsonify({"success": False, "error": "Unauthorized"}), 401

        pending = [
            {
                "company_id": c["company_id"],
                "name": c.get("name"),
                "email": c.get("email"),
                "phone": c.get("phone"),
                "gst_number": c.get("gst_number"),
                "pan_number": c.get("pan_number"),
                "bank_account": c.get("bank_account"),
                "ifsc_code": c.get("ifsc_code"),
                "kyc_docs": c.get("kyc_docs", {}),
                "kyc_status": c.get("kyc_status")
            }
            for c in companies_db.values()
            if c.get("role") == "COMPANY" and c.get("kyc_status") == "PENDING"
        ]

        return jsonify({"success": True, "companies": pending}), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/admin/kyc-approve/<company_id>", methods=["POST"])
def approve_company_kyc(company_id):
    try:
        auth_user = get_auth_user(request)
        if not auth_user or auth_user.get("role") != "ADMIN":
            return jsonify({"success": False, "error": "Unauthorized"}), 401

        company = companies_db.get(company_id)
        if not company or company.get("role") != "COMPANY":
            return jsonify({"success": False, "error": "Company not found"}), 404

        # Approve KYC first (this is the main action)
        company["kyc_status"] = "APPROVED"
        
        # Try to create Razorpay account if available, but don't block approval if it fails
        razorpay_warning = None
        data = request.json or {}
        provided_account_id = data.get("razorpay_account_id")

        if provided_account_id:
            company["razorpay_account_id"] = provided_account_id
        elif razorpay_client:
            try:
                company["razorpay_account_id"] = create_razorpay_linked_account(company)
            except Exception as e:
                # Log warning but don't fail - KYC approval is separate from Razorpay
                razorpay_warning = f"Razorpay account setup skipped: {str(e)}"

        return jsonify({
            "success": True,
            "message": "KYC approved successfully",
            "kyc_status": company.get("kyc_status"),
            "razorpay_account_id": company.get("razorpay_account_id"),
            "warning": razorpay_warning
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/admin/kyc-reject/<company_id>", methods=["POST"])
def reject_company_kyc(company_id):
    try:
        auth_user = get_auth_user(request)
        if not auth_user or auth_user.get("role") != "ADMIN":
            return jsonify({"success": False, "error": "Unauthorized"}), 401

        company = companies_db.get(company_id)
        if not company or company.get("role") != "COMPANY":
            return jsonify({"success": False, "error": "Company not found"}), 404

        company["kyc_status"] = "REJECTED"

        return jsonify({"success": True, "message": "KYC rejected"}), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/admin/pending-applications", methods=["GET"])
def get_pending_applications():
    try:
        auth_user = get_auth_user(request)
        if not auth_user or auth_user.get("role") != "ADMIN":
            return jsonify({"success": False, "error": "Unauthorized"}), 401
        
        pending = [
            {
                **app,
                "farmer_name": farmers_db[app["farmer_id"]].get("name"),
                "requirement_commodity": requirements_db[app["requirement_id"]].get("commodity")
            }
            for app in applications_db.values()
            if app["status"] == "PENDING"
        ]
        
        return jsonify({
            "success": True,
            "applications": pending
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/admin/approve-application/<application_id>", methods=["POST"])
def approve_application(application_id):
    try:
        auth_user = get_auth_user(request)
        if not auth_user or auth_user.get("role") != "ADMIN":
            return jsonify({"success": False, "error": "Unauthorized"}), 401
        
        app = applications_db.get(application_id)
        if not app:
            return jsonify({"success": False, "error": "Application not found"}), 404
        
        app["status"] = "ACCEPTED"
        
        # Trigger smart grouping
        trigger_smart_grouping(app["requirement_id"])
        
        return jsonify({
            "success": True,
            "message": "Application approved"
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/admin/reject-application/<application_id>", methods=["POST"])
def reject_application(application_id):
    try:
        auth_user = get_auth_user(request)
        if not auth_user or auth_user.get("role") != "ADMIN":
            return jsonify({"success": False, "error": "Unauthorized"}), 401
        
        app = applications_db.get(application_id)
        if not app:
            return jsonify({"success": False, "error": "Application not found"}), 404
        
        app["status"] = "REJECTED"
        
        return jsonify({
            "success": True,
            "message": "Application rejected"
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

# ===== SMART GROUPING LOGIC =====
def trigger_smart_grouping(requirement_id: str):
    """Create syndicate groups from accepted farmers"""
    try:
        requirement = requirements_db.get(requirement_id)
        if not requirement:
            return
        
        # Get all accepted applications for this requirement
        accepted_apps = [
            app for app in applications_db.values()
            if app["requirement_id"] == requirement_id and app["status"] == "ACCEPTED"
        ]
        
        if not accepted_apps:
            return
        
        # Group nearby farmers (within 5km)
        grouped = {}
        processed = set()
        
        for app1 in accepted_apps:
            if app1["farmer_id"] in processed:
                continue
            
            farmer1 = farmers_db.get(app1["farmer_id"])
            group_members = [
                {
                    "farmer_id": app1["farmer_id"],
                    "name": farmer1["name"],
                    "quantity": app1["quantity_offered"],
                    "location": f"{farmer1['latitude']},{farmer1['longitude']}",
                    "latitude": farmer1["latitude"],
                    "longitude": farmer1["longitude"]
                }
            ]
            processed.add(app1["farmer_id"])
            
            # Find nearby farmers
            for app2 in accepted_apps:
                if app2["farmer_id"] in processed:
                    continue
                
                farmer2 = farmers_db.get(app2["farmer_id"])
                distance = calculate_distance(
                    farmer1["latitude"], farmer1["longitude"],
                    farmer2["latitude"], farmer2["longitude"]
                )
                
                # 5km radius
                if distance <= 5:
                    group_members.append({
                        "farmer_id": app2["farmer_id"],
                        "name": farmer2["name"],
                        "quantity": app2["quantity_offered"],
                        "location": f"{farmer2['latitude']},{farmer2['longitude']}",
                        "latitude": farmer2["latitude"],
                        "longitude": farmer2["longitude"]
                    })
                    processed.add(app2["farmer_id"])
            
            # Create syndicate group
            if len(group_members) > 1 or sum(m["quantity"] for m in group_members) > 500:
                group_id = str(uuid.uuid4())
                syndicate_groups_db[group_id] = {
                    "group_id": group_id,
                    "requirement_id": requirement_id,
                    "commodity": requirement["commodity"],
                    "destination": requirement["pickup_location"],
                    "total_quantity": sum(m["quantity"] for m in group_members),
                    "pickup_date": requirement["required_by_date"],
                    "status": "FORMING",
                    "members": group_members,
                    "created_at": datetime.now().isoformat()
                }
                
                # Notify farmers
                for member in group_members:
                    create_notification(
                        member["farmer_id"], UserRole.FARMER,
                        "Syndicate Group Formed",
                        f"You're grouped with {len(group_members)} farmers for {requirement['commodity']}",
                        "grouping",
                        group_id
                    )
    except Exception as e:
        print(f"Error in smart grouping: {e}")

# ===== TRUCK ENDPOINTS =====
@app.route("/api/truck/register", methods=["POST"])
def truck_register():
    try:
        data = request.json
        truck_data = TruckRegister(**data)
        
        truck_id = str(uuid.uuid4())
        trucks_db[truck_id] = {
            "truck_id": truck_id,
            "driver_name": truck_data.driver_name,
            "truck_capacity": truck_data.truck_capacity,
            "availability_date": truck_data.availability_date,
            "route_preference": truck_data.route_preference,
            "email": truck_data.email,
            "phone": truck_data.phone,
            "password": hash_password(truck_data.password),
            "role": "TRUCK_OWNER",
            "status": "AVAILABLE",
            "created_at": datetime.now().isoformat()
        }
        
        token = generate_token(truck_id, UserRole.TRUCK_OWNER)
        
        return jsonify({
            "success": True,
            "message": "Truck registered successfully",
            "token": token,
            "truck_id": truck_id,
            "role": "TRUCK_OWNER"
        }), 201
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

# ===== SYNDICATE ENDPOINTS =====
@app.route("/api/syndicate/list", methods=["GET"])
def get_syndicates():
    try:
        syndicates = list(syndicate_groups_db.values())
        return jsonify({
            "success": True,
            "syndicates": syndicates
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

# ===== NOTIFICATION ENDPOINTS =====
@app.route("/api/notifications", methods=["GET"])
def get_notifications():
    try:
        auth_user = get_auth_user(request)
        if not auth_user:
            return jsonify({"success": False, "error": "Unauthorized"}), 401
        
        user_notifications = [
            notif for notif in notifications_db.values()
            if notif["user_id"] == auth_user["user_id"]
        ]
        
        return jsonify({
            "success": True,
            "notifications": user_notifications
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

# ===== ADVANCE PAYMENT ENDPOINTS =====
@app.route("/api/advance-payments/create-order", methods=["POST"])
def create_advance_payment_order():
    """Create 30% advance payment order when company accepts application"""
    try:
        auth_user = get_auth_user(request)
        if not auth_user or auth_user.get("role") != "COMPANY":
            return jsonify({"success": False, "error": "Unauthorized - Only companies can create advance payment"}), 401
        
        if not razorpay_client:
            return jsonify({"success": False, "error": "Razorpay not configured"}), 500

        data = request.json
        payload = AdvancePaymentOrderRequest(**data)

        # Get application details
        application = applications_db.get(payload.application_id)
        if not application:
            return jsonify({"success": False, "error": "Application not found"}), 404

        # Verify company owns this requirement
        requirement = requirements_db.get(application["requirement_id"])
        if not requirement or requirement["company_id"] != auth_user["user_id"]:
            return jsonify({"success": False, "error": "Unauthorized - Not your application"}), 401

        # Calculate 30% advance amount
        advance_amount = payload.total_amount * 0.30
        amount_paise = int(advance_amount * 100)

        # Create Razorpay order
        order = razorpay_client.order.create({
            "amount": amount_paise,
            "currency": "INR",
            "payment_capture": 1,
            "notes": {
                "payment_type": "ADVANCE_30",
                "application_id": payload.application_id,
                "requirement_id": application["requirement_id"],
                "company_id": auth_user["user_id"],
                "farmer_id": application["farmer_id"],
                "total_amount": payload.total_amount,
                "advance_amount": advance_amount
            }
        })

        # Store payment record
        payment_id = f"pay_{str(uuid.uuid4())[:8]}"
        payments_db[payment_id] = {
            "payment_id": payment_id,
            "application_id": payload.application_id,
            "requirement_id": application["requirement_id"],
            "company_id": auth_user["user_id"],
            "farmer_id": application["farmer_id"],
            "payment_type": "ADVANCE_30",
            "total_amount": payload.total_amount,
            "advance_amount": advance_amount,
            "order_id": order["id"],
            "status": "PENDING",
            "created_at": datetime.now().isoformat()
        }

        # Update application with payment info
        application["payment_status"] = "ADVANCE_PENDING"
        application["payment_id"] = payment_id

        return jsonify({
            "success": True,
            "order_id": order["id"],
            "amount": advance_amount,
            "amount_paise": amount_paise,
            "key_id": RAZORPAY_KEY_ID,
            "payment_id": payment_id,
            "message": "30% advance payment order created"
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/advance-payments/verify", methods=["POST"])
def verify_advance_payment():
    """Verify 30% advance payment"""
    try:
        auth_user = get_auth_user(request)
        if not auth_user or auth_user.get("role") != "COMPANY":
            return jsonify({"success": False, "error": "Unauthorized"}), 401
        
        if not razorpay_client:
            return jsonify({"success": False, "error": "Razorpay not configured"}), 500

        data = request.json
        payload = AdvancePaymentVerifyRequest(**data)

        # Verify payment signature
        razorpay_client.utility.verify_payment_signature({
            "razorpay_order_id": payload.order_id,
            "razorpay_payment_id": payload.payment_id,
            "razorpay_signature": payload.signature
        })

        # Find payment record by application_id
        payment_record = None
        for pid, payment in payments_db.items():
            if payment.get("application_id") == payload.application_id and payment.get("order_id") == payload.order_id:
                payment_record = payment
                break

        if not payment_record:
            return jsonify({"success": False, "error": "Payment record not found"}), 404

        # Update payment status
        payment_record.update({
            "razorpay_payment_id": payload.payment_id,
            "status": "PAID",
            "paid_at": datetime.now().isoformat()
        })

        # Update application payment status
        application = applications_db.get(payload.application_id)
        if application:
            application["payment_status"] = "ADVANCE_PAID"

        # Get farmer info for notification
        farmer = farmers_db.get(payment_record["farmer_id"])
        if farmer:
            create_notification(
                payment_record["farmer_id"],
                UserRole.FARMER,
                "💰 Advance Payment Received!",
                f"30% advance payment of ₹{payment_record['advance_amount']:.2f} has been received from the company",
                "payment",
                payload.application_id
            )

        return jsonify({
            "success": True,
            "message": "Advance payment verified successfully",
            "payment_status": "ADVANCE_PAID",
            "amount_paid": payment_record["advance_amount"]
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/final-payments/create-order", methods=["POST"])
def create_final_payment_order():
    """Create 70% final payment order after work completion"""
    try:
        auth_user = get_auth_user(request)
        if not auth_user or auth_user.get("role") != "COMPANY":
            return jsonify({"success": False, "error": "Unauthorized - Only companies can create final payment"}), 401
        
        if not razorpay_client:
            return jsonify({"success": False, "error": "Razorpay not configured"}), 500

        data = request.json
        payload = FinalPaymentOrderRequest(**data)

        # Get application details
        application = applications_db.get(payload.application_id)
        if not application:
            return jsonify({"success": False, "error": "Application not found"}), 404

        # Verify company owns this requirement
        requirement = requirements_db.get(application["requirement_id"])
        if not requirement or requirement["company_id"] != auth_user["user_id"]:
            return jsonify({"success": False, "error": "Unauthorized - Not your application"}), 401

        # Check if advance payment is done
        if application.get("payment_status") != "ADVANCE_PAID":
            return jsonify({"success": False, "error": "Advance payment not completed yet"}), 400

        # Calculate 70% final amount
        final_amount = payload.total_amount * 0.70
        amount_paise = int(final_amount * 100)

        # Create Razorpay order
        order = razorpay_client.order.create({
            "amount": amount_paise,
            "currency": "INR",
            "payment_capture": 1,
            "notes": {
                "payment_type": "FINAL_70",
                "application_id": payload.application_id,
                "requirement_id": application["requirement_id"],
                "company_id": auth_user["user_id"],
                "farmer_id": application["farmer_id"],
                "total_amount": payload.total_amount,
                "final_amount": final_amount
            }
        })

        # Store payment record
        payment_id = f"pay_final_{str(uuid.uuid4())[:8]}"
        payments_db[payment_id] = {
            "payment_id": payment_id,
            "application_id": payload.application_id,
            "requirement_id": application["requirement_id"],
            "company_id": auth_user["user_id"],
            "farmer_id": application["farmer_id"],
            "payment_type": "FINAL_70",
            "total_amount": payload.total_amount,
            "final_amount": final_amount,
            "order_id": order["id"],
            "status": "PENDING",
            "created_at": datetime.now().isoformat()
        }

        # Update application with final payment info
        application["payment_status"] = "FINAL_PENDING"
        application["final_payment_id"] = payment_id

        return jsonify({
            "success": True,
            "order_id": order["id"],
            "amount": final_amount,
            "amount_paise": amount_paise,
            "key_id": RAZORPAY_KEY_ID,
            "payment_id": payment_id,
            "message": "70% final payment order created"
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/final-payments/verify", methods=["POST"])
def verify_final_payment():
    """Verify 70% final payment"""
    try:
        auth_user = get_auth_user(request)
        if not auth_user or auth_user.get("role") != "COMPANY":
            return jsonify({"success": False, "error": "Unauthorized"}), 401
        
        if not razorpay_client:
            return jsonify({"success": False, "error": "Razorpay not configured"}), 500

        data = request.json
        payload = FinalPaymentVerifyRequest(**data)

        # Verify payment signature
        razorpay_client.utility.verify_payment_signature({
            "razorpay_order_id": payload.order_id,
            "razorpay_payment_id": payload.payment_id,
            "razorpay_signature": payload.signature
        })

        # Find payment record
        payment_record = None
        for pid, payment in payments_db.items():
            if payment.get("application_id") == payload.application_id and payment.get("order_id") == payload.order_id:
                payment_record = payment
                break

        if not payment_record:
            return jsonify({"success": False, "error": "Payment record not found"}), 404

        # Update payment status
        payment_record.update({
            "razorpay_payment_id": payload.payment_id,
            "status": "PAID",
            "paid_at": datetime.now().isoformat()
        })

        # Update application payment status - COMPLETED
        application = applications_db.get(payload.application_id)
        if application:
            application["payment_status"] = "COMPLETED"

        # Notify farmer
        farmer = farmers_db.get(payment_record["farmer_id"])
        if farmer:
            create_notification(
                payment_record["farmer_id"],
                UserRole.FARMER,
                "🎉 Final Payment Received!",
                f"70% final payment of ₹{payment_record['final_amount']:.2f} has been received. Transaction completed!",
                "payment",
                payload.application_id
            )

        return jsonify({
            "success": True,
            "message": "Final payment verified successfully. Transaction completed!",
            "payment_status": "COMPLETED",
            "amount_paid": payment_record["final_amount"]
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

# ===== HEALTH CHECK =====
@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({
        "success": True,
        "message": "Agri-Procure Backend Running",
        "timestamp": datetime.now().isoformat()
    }), 200

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5003, debug=True)