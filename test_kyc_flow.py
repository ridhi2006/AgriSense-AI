#!/usr/bin/env python3
"""Test full KYC flow: register company, admin approves, farmer sees requirements"""

import requests
import json

BASE_URL = 'http://localhost:5003/api'

print("="*60)
print("TEST: KYC SECURITY GATE + FARMER VISIBILITY")
print("="*60)

# Step 1: Register a company
print("\n1️⃣  REGISTERING COMPANY WITH KYC...")
company_data = {
    'name': 'Green Valley Supplies',
    'gst_number': '12AB34CD5678901',  
    'contact_person': 'Sanjay Gupta',
    'email': 'sanjay@greenvalley.com',
    'phone': '9876543210',
    'location': 'Pune',
    'password': 'GreenValley@123',
    'pan_number': 'ABCDE1234H',      
    'bank_account': '987654321098',   
    'ifsc_code': 'HDFC0000456'        
}

company_resp = requests.post(f'{BASE_URL}/company/register', json=company_data)
if company_resp.status_code == 201:
    company_id = company_resp.json().get('company_id')
    token = company_resp.json().get('token')
    kyc_status = company_resp.json().get('kyc_status')
    print(f"✅ Company registered (ID: {company_id[:20]}...)")
    print(f"   KYC Status: {kyc_status}")
else:
    print(f"❌ Registration failed: {company_resp.json().get('error')}")
    exit(1)

# Step 2: Try to post requirement (should fail - KYC not approved)
print("\n2️⃣  TRYING TO POST REQUIREMENT (Should FAIL - KYC not approved)...")
requirement_data = {
    'commodity': 'Wheat',
    'quantity_required': 1000,
    'quality_spec': 'Grade A',
    'required_by_date': '2024-12-31',
    'pickup_location': 'Pune',
    'price_range': {'min': 100, 'max': 150}
}

req_resp = requests.post(
    f'{BASE_URL}/company/post-requirement',
    json=requirement_data,
    headers={'Authorization': f'Bearer {token}'}
)

if req_resp.status_code == 403:
    print(f"✅ BLOCKED! Company cannot post requirement")
    print(f"   Reason: {req_resp.json().get('error')[:80]}")
elif req_resp.status_code == 201:
    print(f"❌ ERROR: Should have been blocked!")
else:
    print(f"⚠️  Unexpected status: {req_resp.status_code}")

# Step 3: GET FARMER REQUIREMENTS (should show no requirements from pending company)
print("\n3️⃣  FARMER CHECKING AVAILABLE REQUIREMENTS (before approval)...")

# Register a farmer (simplified)
farmer_data = {
    'name': 'Harvest Farmers',
    'land_acre': 50,
    'crop_type': 'Wheat',
    'expected_production': 5000,
    'harvest_date': '2024-12-15',
    'latitude': 18.5204,
    'longitude': 73.8567,
    'storage_available': True,
    'email': 'farmers@harvest.com',
    'phone': '9876543211',
    'password': 'Harvest@123'
}

farmer_resp = requests.post(f'{BASE_URL}/farmer/register', json=farmer_data)
if farmer_resp.status_code == 201:
    farmer_token = farmer_resp.json().get('token')
    print(f"✅ Farmer registered")
    
    # Farmer tries to see requirements
    req_list = requests.get(
        f'{BASE_URL}/farmer/available-requirements',
        headers={'Authorization': f'Bearer {farmer_token}'}
    )
    
    if req_list.status_code == 200:
        reqs = req_list.json().get('requirements', [])
        if len(reqs) == 0:
            print(f"✅ FARMER SEES NO REQUIREMENTS (because company KYC not approved)")
        else:
            print(f"❌ ERROR: Farmer should see zero requirements!")
            print(f"   Found {len(reqs)} requirements")
    else:
        print(f"⚠️  Error fetching requirements: {req_list.status_code}")
else:
    print(f"❌ Farmer registration failed: {farmer_resp.json().get('error')}")

print("\n" + "="*60)
print("KYC SECURITY GATE TEST COMPLETED")
print("="*60)
