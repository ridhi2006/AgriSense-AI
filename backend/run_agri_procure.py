#!/usr/bin/env python3
"""
Agri-Procure Backend Startup Script
Starts the Flask API server on port 5003
"""

import subprocess
import sys
import os

def main():
    # Get the directory where this script is located
    script_dir = os.path.dirname(os.path.abspath(__file__))
    
    print("=" * 60)
    print("🌾 Agri-Procure B2B Platform - Backend Server")
    print("=" * 60)
    print(f"📍 Starting server on http://localhost:5003")
    print(f"📁 Working directory: {script_dir}")
    print()
    print("Available endpoints:")
    print("  • Company: /api/company/register, /api/company/login, /api/company/post-requirement")
    print("  • Farmer: /api/farmer/register, /api/farmer/login, /api/farmer/apply-requirement")
    print("  • Admin: /api/admin/login, /api/admin/pending-applications, /api/admin/approve-application")
    print("  • Truck: /api/truck/register")
    print("  • Syndicate: /api/syndicate/list")
    print("=" * 60)
    print()
    
    # Change to the backend directory
    os.chdir(script_dir)
    
    # Start the Flask app
    try:
        subprocess.run([
            sys.executable, "-m", "flask", 
            "--app", "agri_procure_api", 
            "run", 
            "--host", "0.0.0.0",
            "--port", "5003"
        ])
    except KeyboardInterrupt:
        print("\n\nServer stopped by user.")
        sys.exit(0)
    except Exception as e:
        print(f"Error starting server: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
