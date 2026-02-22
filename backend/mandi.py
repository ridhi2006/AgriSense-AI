from flask import Flask, request, jsonify
import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry
from datetime import datetime
from flask_cors import CORS
import json
import os

app = Flask(__name__)
CORS(app, 
     resources={r"/*": {
         "origin": ["http://localhost:8080", "http://127.0.0.1:8080"],
         "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
         "allow_headers": ["Content-Type", "Authorization"],
         "supports_credentials": True,
         "max_age": 3600
     }})

API_KEY = "579b464db66ec23bdd00000142a9579863644a604debe8d44b53d0dd"
RESOURCE_ID = "35985678-0d79-46b4-9ed6-6f13308a1d24"

# File to store alerts
ALERTS_FILE = "price_alerts.json"

# ===== RETRY SESSION SETUP =====
def create_session():
    """Create a requests session with retry logic and timeout"""
    session = requests.Session()
    
    # Retry strategy
    retry_strategy = Retry(
        total=3,  # 3 retries
        backoff_factor=2,  # Wait 2, 4, 8 seconds between retries
        status_forcelist=[429, 500, 502, 503, 504],
        allowed_methods=["GET", "POST"]
    )
    
    adapter = HTTPAdapter(max_retries=retry_strategy)
    session.mount("http://", adapter)
    session.mount("https://", adapter)
    
    return session

# Create global session
api_session = create_session()

# Commodity mapping: User-friendly name -> API dataset name
COMMODITY_MAPPING = {
    # Grains
    "rice": "Paddy",
    "paddy": "Paddy",
    "wheat": "Wheat",
    "maize": "Maize",
    "corn": "Maize",
    "bajra": "Bajra",
    "jowar": "Jowar",
    "sorghum": "Jowar",
    "barley": "Barley",
    "ragi": "Ragi",
    
    # Pulses
    "gram": "Gram",
    "chana": "Gram",
    "chickpea": "Gram",
    "tur": "Tur",
    "arhar": "Tur",
    "pigeon pea": "Tur",
    "moong": "Moong",
    "green gram": "Moong",
    "urad": "Urad",
    "black gram": "Urad",
    "masoor": "Masoor",
    "lentil": "Masoor",
    
    # Vegetables
    "potato": "Potato",
    "aloo": "Potato",
    "tomato": "Tomato",
    "tamatar": "Tomato",
    "onion": "Onion",
    "pyaz": "Onion",
    "brinjal": "Brinjal",
    "baingan": "Brinjal",
    "eggplant": "Brinjal",
    "cabbage": "Cabbage",
    "patta gobi": "Cabbage",
    "cauliflower": "Cauliflower",
    "phool gobi": "Cauliflower",
    "beans": "Beans",
    "peas": "Peas",
    "matar": "Peas",
    "carrot": "Carrot",
    "gajar": "Carrot",
    "cucumber": "Cucumber",
    "kheera": "Cucumber",
    "bitter gourd": "Bitter gourd",
    "karela": "Bitter gourd",
    "bottle gourd": "Bottle gourd",
    "lauki": "Bottle gourd",
    "pumpkin": "Pumpkin",
    "kaddu": "Pumpkin",
    "lady finger": "Lady Finger",
    "bhindi": "Lady Finger",
    "okra": "Lady Finger",
    
    # Fruits
    "mango": "Mango",
    "aam": "Mango",
    "banana": "Banana",
    "kela": "Banana",
    "apple": "Apple",
    "seb": "Apple",
    "grapes": "Grapes",
    "angoor": "Grapes",
    "orange": "Orange",
    "santra": "Orange",
    "papaya": "Papaya",
    "papita": "Papaya",
    "guava": "Guava",
    "amrood": "Guava",
    "pomegranate": "Pomegranate",
    "anar": "Pomegranate",
    "watermelon": "Water Melon",
    "tarbooz": "Water Melon",
    
    # Cash Crops
    "sugarcane": "Sugarcane",
    "ganna": "Sugarcane",
    "cotton": "Cotton",
    "kapas": "Cotton",
    "groundnut": "Groundnut",
    "moongfali": "Groundnut",
    "peanut": "Groundnut",
    "soybean": "Soyabean",
    "soyabean": "Soyabean",
    "mustard": "Mustard",
    "sarson": "Mustard",
    "sunflower": "Sunflower",
    "sesame": "Sesame",
    "til": "Sesame",
    
    # Spices
    "turmeric": "Turmeric",
    "haldi": "Turmeric",
    "coriander": "Coriander",
    "dhaniya": "Coriander",
    "cumin": "Cumin",
    "jeera": "Cumin",
    "chilli": "Chilli",
    "mirch": "Chilli",
    "pepper": "Pepper",
    "kali mirch": "Pepper",
    "ginger": "Ginger",
    "adrak": "Ginger",
    "garlic": "Garlic",
    "lahsun": "Garlic",
}

def map_commodity(user_input):
    """Convert user-friendly commodity name to dataset name"""
    if not user_input:
        return None
    
    user_input_lower = user_input.lower().strip()
    
    if user_input_lower in COMMODITY_MAPPING:
        return COMMODITY_MAPPING[user_input_lower]
    
    return user_input.title()


# Initialize alerts file if not exists
if not os.path.exists(ALERTS_FILE):
    with open(ALERTS_FILE, 'w') as f:
        json.dump([], f)

        
def check_alerts(state, commodity, current_price):
    """Check if any alerts are triggered"""
    with open(ALERTS_FILE, 'r') as f:
        alerts = json.load(f)
    
    triggered = []
    for alert in alerts:
        if (alert.get("active") and 
            alert.get("state") == state and 
            alert.get("commodity") == commodity):
            
            target = alert.get("target_price")
            condition = alert.get("condition")
            
            if condition == "above" and current_price >= target:
                triggered.append(alert)
            elif condition == "below" and current_price <= target:
                triggered.append(alert)
    
    return triggered


# ===== NEW FILTER ENDPOINTS =====

@app.route("/filters", methods=["GET"])
def get_filters():
    """Get all available states"""
    url = f"https://api.data.gov.in/resource/{RESOURCE_ID}"
    
    params = {
        "api-key": API_KEY,
        "format": "json",
        "limit": 10000
    }
    
    try:
        response = api_session.get(url, params=params, timeout=30)
        response.raise_for_status()
        data = response.json()
        records = data.get("records", [])
        
        states = sorted(list(set([r.get("State", "") for r in records if r.get("State")])))
        
        return jsonify({"states": states})
    
    except requests.exceptions.Timeout:
        return jsonify({"error": "Request timed out. Please try again."}), 504
    except requests.exceptions.ConnectionError:
        return jsonify({"error": "Failed to connect to API. Check your internet connection."}), 503
    except Exception as e:
        return jsonify({"error": f"Error: {str(e)}"}), 500


@app.route("/districts", methods=["GET"])
def get_districts():
    """Get districts for a specific state"""
    state = request.args.get("state")
    
    if not state:
        return jsonify({"error": "State parameter required"}), 400
    
    url = f"https://api.data.gov.in/resource/{RESOURCE_ID}"
    
    params = {
        "api-key": API_KEY,
        "format": "json",
        "limit": 10000,
        "filters[state]": state
    }
    
    try:
        response = api_session.get(url, params=params, timeout=30)
        response.raise_for_status()
        data = response.json()
        records = data.get("records", [])
        
        districts = sorted(list(set([r.get("District", "") for r in records if r.get("District")])))
        
        return jsonify({"districts": districts})
    
    except requests.exceptions.Timeout:
        return jsonify({"error": "Request timed out. Please try again."}), 504
    except requests.exceptions.ConnectionError:
        return jsonify({"error": "Failed to connect to API. Check your internet connection."}), 503
    except Exception as e:
        return jsonify({"error": f"Error: {str(e)}"}), 500


@app.route("/commodities", methods=["GET"])
def get_commodities():
    """Get commodities for a specific state and district"""
    state = request.args.get("state")
    district = request.args.get("district")
    
    if not state or not district:
        return jsonify({"error": "State and district parameters required"}), 400
    
    url = f"https://api.data.gov.in/resource/{RESOURCE_ID}"
    
    params = {
        "api-key": API_KEY,
        "format": "json",
        "limit": 10000,
        "filters[state]": state,
        "filters[district]": district
    }
    
    try:
        response = api_session.get(url, params=params, timeout=30)
        response.raise_for_status()
        data = response.json()
        records = data.get("records", [])
        
        commodities = sorted(list(set([r.get("Commodity", "") for r in records if r.get("Commodity")])))

        return jsonify({"commodities": commodities})
    
    except requests.exceptions.Timeout:
        return jsonify({"error": "Request timed out. Please try again."}), 504
    except requests.exceptions.ConnectionError:
        return jsonify({"error": "Failed to connect to API. Check your internet connection."}), 503
    except Exception as e:
        return jsonify({"error": f"Error: {str(e)}"}), 500


@app.route("/debug/test-api", methods=["GET"])
def debug_test_api():
    """Debug endpoint to test API connectivity and data availability"""
    state = request.args.get("state", "Haryana")
    district = request.args.get("district", "Karnal")
    commodity = request.args.get("commodity", "Wheat")
    
    url = f"https://api.data.gov.in/resource/{RESOURCE_ID}"
    
    # Test 1: Get records for state + district + commodity
    params = {
        "api-key": API_KEY,
        "format": "json",
        "limit": 100,
        "filters[state]": state,
        "filters[district]": district,
        "filters[commodity]": commodity
    }
    
    try:
        response = api_session.get(url, params=params, timeout=30)
        response.raise_for_status()
        data = response.json()
        records = data.get("records", [])
        
        return jsonify({
            "status": "success",
            "query": {
                "state": state,
                "district": district,
                "commodity": commodity
            },
            "records_found": len(records),
            "sample_record": records[0] if records else None,
            "all_records_count": data.get("records", [])[:3] if records else []
        })
    
    except Exception as e:
        return jsonify({
            "status": "error",
            "error": str(e),
            "type": type(e).__name__
        }), 500


# ===== EXISTING ENDPOINTS (UPDATED) =====

@app.route("/mandi-prices", methods=["GET"])
def get_mandi_prices():
    state = request.args.get("state")
    district = request.args.get("district")
    commodity = request.args.get("commodity")
    
    if not state or not district or not commodity:
        return jsonify({
            "error": "Missing required parameters: state, district, commodity",
            "received": {"state": state, "district": district, "commodity": commodity}
        }), 400
    
    mapped_commodity = map_commodity(commodity)
    original_commodity = commodity

    url = f"https://api.data.gov.in/resource/{RESOURCE_ID}"

    params = {
        "api-key": API_KEY,
        "format": "json",
        "limit": 1000,
        "filters[state]": state,
        "filters[district]": district,
        "filters[commodity]": mapped_commodity
    }

    try:
        response = api_session.get(url, params=params, timeout=30)
        response.raise_for_status()
        data = response.json()
        records = data.get("records", [])

        if not records:
            return jsonify({
                "error": f"No data found for {original_commodity} in {district}, {state}",
                "searched_as": mapped_commodity,
                "debug_info": {
                    "original_commodity": original_commodity,
                    "mapped_commodity": mapped_commodity,
                    "state": state,
                    "district": district,
                    "api_records_count": len(records)
                }
            }), 404

        cleaned = []

        for r in records:
            try:
                modal_price = r.get("Modal_Price", "")
                arrival_date = r.get("Arrival_Date", "")
                market = r.get("Market", "Unknown")
                
                if not modal_price or not arrival_date:
                    continue
                
                cleaned.append({
                    "price": float(modal_price),
                    "date": datetime.strptime(arrival_date, "%d/%m/%Y"),
                    "market": market
                })
            except (ValueError, TypeError):
                continue

        if not cleaned:
            return jsonify({
                "error": "No valid price data available",
                "debug_info": {
                    "raw_records": len(records),
                    "cleaned_records": len(cleaned)
                }
            }), 404

        cleaned.sort(key=lambda x: x["date"])

        prices = [x["price"] for x in cleaned]
        dates = [x["date"].strftime("%d-%m") for x in cleaned]

        if len(prices) >= 2:
            today_price = prices[-1]
            yesterday_price = prices[-2]
            change = today_price - yesterday_price
        elif len(prices) == 1:
            today_price = prices[0]
            yesterday_price = None
            change = None
        else:
            return jsonify({"error": "Not enough price data to calculate trends"}), 404

        if change is not None:
            if change > 0:
                trend = "increasing"
                insight = "📈 Prices rising – wait before selling"
            elif change < 0:
                trend = "decreasing"
                insight = "📉 Prices falling – sell early"
            else:
                trend = "stable"
                insight = "⚖️ Prices stable – sell as per need"
        else:
            trend = "unknown"
            insight = "Not enough data to determine trend"

        triggered_alerts = check_alerts(state, mapped_commodity, today_price)

        return jsonify({
            "commodity": original_commodity,
            "searched_as": mapped_commodity,
            "today_price": today_price,
            "yesterday_price": yesterday_price,
            "min_price": min(prices),
            "max_price": max(prices),
            "trend": trend,
            "change": round(change, 2) if change is not None else None,
            "insight": insight,
            "graph": {
                "dates": dates,
                "prices": prices
            },
            "triggered_alerts": triggered_alerts
        })
    
    except requests.exceptions.Timeout:
        return jsonify({"error": "Request timed out. Please try again."}), 504
    except requests.exceptions.ConnectionError:
        return jsonify({"error": "Failed to connect to API. Check your internet connection."}), 503
    except Exception as e:
        return jsonify({"error": f"Error: {str(e)}", "type": type(e).__name__}), 500


@app.route("/market-comparison", methods=["GET"])
def market_comparison():
    state = request.args.get("state")
    district = request.args.get("district")
    commodity = request.args.get("commodity")
    
    mapped_commodity = map_commodity(commodity)
    original_commodity = commodity

    url = f"https://api.data.gov.in/resource/{RESOURCE_ID}"

    params = {
        "api-key": API_KEY,
        "format": "json",
        "limit": 1000,
        "filters[state]": state,
        "filters[district]": district,
        "filters[commodity]": mapped_commodity
    }

    try:
        response = api_session.get(url, params=params, timeout=30)
        response.raise_for_status()
        data = response.json()
        records = data.get("records", [])

        if not records:
            return jsonify({
                "error": f"No markets found for {original_commodity} in {district}, {state}",
                "searched_as": mapped_commodity
            }), 404

        market_data = {}

        for r in records:
            try:
                market = r.get("Market", "Unknown")
                modal_price = float(r.get("Modal_Price", 0))
                arrival_date = datetime.strptime(r.get("Arrival_Date", ""), "%d/%m/%Y")
                district_name = r.get("District", "Unknown")
                
                if market not in market_data or arrival_date > market_data[market]["date"]:
                    market_data[market] = {
                        "price": modal_price,
                        "date": arrival_date,
                        "district": district_name
                    }
            except:
                continue

        if not market_data:
            return jsonify({"error": "No valid market data"}), 404

        markets = []
        for market, info in market_data.items():
            markets.append({
                "market": market,
                "district": info["district"],
                "price": info["price"],
                "date": info["date"].strftime("%d/%m/%Y")
            })

        markets.sort(key=lambda x: x["price"], reverse=True)

        best_market = markets[0]
        worst_market = markets[-1]
        avg_price = sum(m["price"] for m in markets) / len(markets)

        return jsonify({
            "commodity": original_commodity,
            "searched_as": mapped_commodity,
            "total_markets": len(markets),
            "best_market": best_market,
            "worst_market": worst_market,
            "average_price": round(avg_price, 2),
            "price_difference": round(best_market["price"] - worst_market["price"], 2),
            "all_markets": markets
        })
    
    except requests.exceptions.Timeout:
        return jsonify({"error": "Request timed out. Please try again."}), 504
    except requests.exceptions.ConnectionError:
        return jsonify({"error": "Failed to connect to API. Check your internet connection."}), 503
    except Exception as e:
        return jsonify({"error": f"Error: {str(e)}"}), 500


# ===== COMMODITY MAPPING ENDPOINT =====

@app.route("/commodity-mapping", methods=["GET"])
def get_commodity_mapping():
    """Return all supported commodity mappings"""
    return jsonify({
        "mappings": COMMODITY_MAPPING,
        "supported_commodities": list(set(COMMODITY_MAPPING.values()))
    })


@app.route("/map-commodity", methods=["GET"])
def map_commodity_endpoint():
    """Map a single commodity name"""
    commodity = request.args.get("commodity")
    mapped = map_commodity(commodity)
    
    return jsonify({
        "original": commodity,
        "mapped": mapped,
        "found_in_mapping": commodity.lower() in COMMODITY_MAPPING if commodity else False
    })


# ===== PRICE ALERTS ENDPOINTS =====

@app.route("/alerts", methods=["GET"])
def get_alerts():
    """Get all alerts for a user"""
    user_id = request.args.get("user_id", "default_user")
    
    with open(ALERTS_FILE, 'r') as f:
        all_alerts = json.load(f)
    
    user_alerts = [a for a in all_alerts if a.get("user_id") == user_id]
    
    return jsonify({"alerts": user_alerts})


@app.route("/alerts", methods=["POST"])
def create_alert():
    """Create a new price alert"""
    data = request.json
    
    user_commodity = data.get("commodity")
    mapped_commodity = map_commodity(user_commodity)
    
    alert = {
        "id": datetime.now().strftime("%Y%m%d%H%M%S%f"),
        "user_id": data.get("user_id", "default_user"),
        "state": data.get("state"),
        "commodity": mapped_commodity,
        "user_commodity": user_commodity,
        "target_price": float(data.get("target_price")),
        "condition": data.get("condition"),
        "created_at": datetime.now().isoformat(),
        "active": True
    }
    
    with open(ALERTS_FILE, 'r') as f:
        alerts = json.load(f)
    
    alerts.append(alert)
    
    with open(ALERTS_FILE, 'w') as f:
        json.dump(alerts, f, indent=2)
    
    return jsonify({
        "message": "Alert created successfully",
        "alert": alert
    }), 201


@app.route("/alerts/<alert_id>", methods=["DELETE"])
def delete_alert(alert_id):
    """Delete an alert"""
    with open(ALERTS_FILE, 'r') as f:
        alerts = json.load(f)
    
    alerts = [a for a in alerts if a.get("id") != alert_id]
    
    with open(ALERTS_FILE, 'w') as f:
        json.dump(alerts, f, indent=2)
    
    return jsonify({"message": "Alert deleted successfully"})


if __name__ == "__main__":
    app.run(port=5001, debug=True)














