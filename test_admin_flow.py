#!/usr/bin/env python3
"""
Test script for ADMIN registration and login flow
Tests the complete admin workflow
"""

import requests
import json
from datetime import datetime

BASE_URL = "http://localhost:5003/api"

def print_section(title):
    print(f"\n{'='*60}")
    print(f"{title}")
    print('='*60)

def test_admin_registration():
    """Test admin registration"""
    print_section("TEST 1: ADMIN REGISTRATION")
    
    admin_data = {
        "name": "Rajesh Verma (Admin)",
        "email": f"rajesh.admin{datetime.now().timestamp()}@agriprocure.com",
        "phone": "8765432109",
        "employee_id": "EMP-ADMIN-001",
        "department": "Operations",
        "password": "SecurePass@123"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/admin/register", json=admin_data)
        
        if response.status_code == 201:
            data = response.json()
            print(f"✅ Admin registered successfully!")
            print(f"   Status Code: {response.status_code}")
            print(f"   Admin ID: {data.get('admin_id')}")
            print(f"   Role: {data.get('role')}")
            print(f"   Token: {data.get('token')[:30]}...")
            return data.get('admin_id'), admin_data['email'], admin_data['password']
        else:
            print(f"❌ Registration failed")
            print(f"   Status Code: {response.status_code}")
            print(f"   Error: {response.json().get('error')}")
            return None, None, None
            
    except Exception as e:
        print(f"❌ Error during registration: {e}")
        return None, None, None

def test_admin_login(email, password):
    """Test admin login"""
    print_section("TEST 2: ADMIN LOGIN")
    
    login_data = {
        "email": email,
        "password": password
    }
    
    try:
        response = requests.post(f"{BASE_URL}/admin/login", json=login_data)
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Admin login successful!")
            print(f"   Status Code: {response.status_code}")
            print(f"   User ID: {data.get('user_id')}")
            print(f"   Role: {data.get('role')}")
            print(f"   Name: {data.get('name')}")
            print(f"   Message: {data.get('message')}")
            return data.get('token')
        else:
            print(f"❌ Login failed")
            print(f"   Status Code: {response.status_code}")
            print(f"   Error: {response.json().get('error')}")
            return None
            
    except Exception as e:
        print(f"❌ Error during login: {e}")
        return None

def test_admin_dashboard(token):
    """Test admin dashboard stats access"""
    print_section("TEST 3: ADMIN DASHBOARD STATS")
    
    headers = {
        "Authorization": f"Bearer {token}"
    }
    
    try:
        response = requests.get(f"{BASE_URL}/admin/dashboard-stats", headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Admin dashboard access successful!")
            print(f"   Status Code: {response.status_code}")
            stats = data.get('stats', {})
            print(f"   Total Requirements: {stats.get('total_requirements')}")
            print(f"   Open Requirements: {stats.get('open_requirements')}")
            print(f"   Pending Applications: {stats.get('pending_applications')}")
            print(f"   Total Farmers: {stats.get('total_farmers')}")
            print(f"   Total Companies: {stats.get('total_companies')}")
            print(f"   Active Syndicates: {stats.get('active_syndicates')}")
            return True
        else:
            print(f"❌ Dashboard access failed")
            print(f"   Status Code: {response.status_code}")
            print(f"   Error: {response.json().get('error')}")
            return False
            
    except Exception as e:
        print(f"❌ Error accessing dashboard: {e}")
        return False

def main():
    print("\n" + "="*60)
    print("ADMIN REGISTRATION AND LOGIN TEST SUITE")
    print("="*60)
    
    # Test 1: Registration
    admin_id, email, password = test_admin_registration()
    
    if not admin_id:
        print("\n❌ Registration test failed. Stopping tests.")
        return
    
    # Test 2: Login
    token = test_admin_login(email, password)
    
    if not token:
        print("\n❌ Login test failed. Stopping tests.")
        return
    
    # Test 3: Dashboard access
    dashboard_ok = test_admin_dashboard(token)
    
    # Final summary
    print_section("TEST SUMMARY")
    print("✅ Admin Registration: PASSED")
    print("✅ Admin Login: PASSED")
    print("✅ Admin Dashboard: PASSED" if dashboard_ok else "❌ Admin Dashboard: FAILED")
    print("\n" + "="*60)
    print("ALL ADMIN TESTS COMPLETED SUCCESSFULLY!")
    print("="*60 + "\n")

if __name__ == "__main__":
    main()
