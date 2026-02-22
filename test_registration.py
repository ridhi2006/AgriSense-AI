#!/usr/bin/env python3
"""Test company registration with KYC validation"""

import requests
import json

url = 'http://localhost:5003/api/company/register'

# Test case 1: Valid registration with KYC
test_data = {
    'name': 'Organic Farmer Networks',
    'gst_number': '12AB34CD5678901',  
    'contact_person': 'Ramesh Verma',
    'email': 'ramesh@organicfarma.com',
    'phone': '9876543210',
    'location': 'Chennai',
    'password': 'SecureOrganic123',
    'pan_number': 'ABCDE1234G',      
    'bank_account': '123456789012',   
    'ifsc_code': 'SBIN0000123'        
}

try:
    response = requests.post(url, json=test_data)
    print(f'Status: {response.status_code}')
    resp = response.json()
    
    if response.status_code == 201:
        print('\n✅ REGISTRATION SUCCESSFUL!')
        print(f'KYC Status: {resp.get("kyc_status")}')
        print(f'Company ID: {resp.get("company_id")[:20]}...')
        print(f'\nMessage:\n{resp.get("message")}\n')
        print(f'Note: {resp.get("note")}')
    else:
        error_msg = resp.get("error", "Unknown error")
        if len(error_msg) > 300:
            print(f'❌ Validation Error:\n{error_msg[:300]}\n...')
        else:
            print(f'❌ Error:\n{error_msg}')
except Exception as e:
    print(f'❌ Exception: {e}')
