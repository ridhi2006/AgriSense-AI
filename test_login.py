#!/usr/bin/env python3
"""Test company login with KYC status"""

import requests
import json

url = 'http://localhost:5003/api/company/login'

# Test login with pending KYC
login_data = {
    'email': 'ramesh@organicfarma.com',
    'password': 'SecureOrganic123'
}

try:
    response = requests.post(url, json=login_data)
    print(f'Status: {response.status_code}')
    resp = response.json()
    
    if response.status_code == 200:
        print('\n✅ LOGIN SUCCESSFUL!')
        print(f'Message: {resp.get("message")}')
        print(f'User ID: {resp.get("user_id")[:20]}...')
        print(f'Role: {resp.get("role")}')
        print(f'\nKYC Status: {resp.get("kyc_status")}')
        print(f'Account Active: {resp.get("account_active")}')
        if resp.get("warning"):
            print(f'\nWarning: {resp.get("warning")}')
    else:
        print(f'❌ Error: {resp.get("error")}')
except Exception as e:
    print(f'❌ Exception: {e}')
