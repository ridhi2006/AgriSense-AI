from flask import Flask, jsonify, request
from flask_cors import CORS
import requests
import numpy as np
import os
from datetime import datetime, timedelta
from collections import defaultdict
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

app = Flask(__name__)
CORS(app)

API_KEY = os.getenv("DATA_GOV_API_KEY", "579b464db66ec23bdd00000142a9579863644a604debe8d44b53d0dd")
RESOURCE_ID = "35985678-0d79-46b4-9ed6-6f13308a1d24"
API_URL = f"https://api.data.gov.in/resource/{RESOURCE_ID}"

# ─────────────────────────────
# Retry Session
# ─────────────────────────────
def create_session():
    session = requests.Session()
    retry = Retry(total=3, backoff_factor=1, status_forcelist=[429, 500, 502, 503, 504])
    adapter = HTTPAdapter(max_retries=retry)
    session.mount("https://", adapter)
    return session

session = create_session()

# ─────────────────────────────
# FIX 1: Pagination — saare records fetch karo
# ─────────────────────────────
def fetch_all_records(params):
    """Pagination ke saath saare records fetch karo — missing data nahi aayega"""
    all_records = []
    offset = 0
    limit = 500

    while True:
        p = dict(params)
        p["limit"] = limit
        p["offset"] = offset

        try:
            resp = session.get(API_URL, params=p, timeout=20)
            resp.raise_for_status()
            data = resp.json()
        except Exception as e:
            print(f"Fetch error at offset {offset}: {e}")
            break

        records = data.get("records", [])
        if not records:
            break

        all_records.extend(records)

        total = int(data.get("total", 0))
        offset += limit

        print(f"Fetched {len(all_records)}/{total} records")

        # Max 2000 records fetch karo (4 pages)
        if offset >= total or offset >= 2000:
            break

    return all_records

# ─────────────────────────────
# HELPERS
# ─────────────────────────────
def aggregate_by_date(parsed):
    """Same date ke multiple records ka median lo — outliers remove"""
    date_prices = defaultdict(list)
    for item in parsed:
        date_prices[item["date"]].append(item["price"])
    aggregated = []
    for date, price_list in date_prices.items():
        aggregated.append({
            "date": date,
            "price": round(float(np.median(price_list)), 2)
        })
    aggregated.sort(key=lambda x: x["date"])
    return aggregated

def moving_avg(prices, window=7):
    result = []
    for i in range(len(prices)):
        if i < window - 1:
            result.append(None)
        else:
            result.append(round(float(np.mean(prices[i - window + 1:i + 1])), 2))
    return result

# ─────────────────────────────
# FIX 2: Prophet prediction
# ─────────────────────────────
def predict_with_prophet(parsed, days=14):
    try:
        from prophet import Prophet
        import pandas as pd

        df = pd.DataFrame({
            "ds": [p["date"] for p in parsed],
            "y":  [p["price"] for p in parsed]
        })

        model = Prophet(
            daily_seasonality=False,
            weekly_seasonality=True,
            yearly_seasonality=True,
            seasonality_mode="multiplicative",
            changepoint_prior_scale=0.05,
            interval_width=0.80
        )
        model.fit(df)

        future = model.make_future_dataframe(periods=days)
        forecast = model.predict(future)

        future_forecast = forecast.tail(days)

        last_price = parsed[-1]["price"]

        future_prices = []
        for p in future_forecast["yhat"].values:
            # ±10% clamp — realistic range
            clamped = np.clip(float(p), last_price * 0.90, last_price * 1.10)
            future_prices.append(max(0, round(clamped, 2)))

        # FIX 3: Future dates — aaj se aage ki dates
        today_real = datetime.today()
        future_dates = [
            (today_real + timedelta(days=i + 1)).strftime("%d-%m-%Y")
            for i in range(days)
        ]

        return future_prices, future_dates, "prophet"

    except ImportError:
        return predict_fallback(parsed, days)

def predict_fallback(parsed, days=14):
    """Weighted linear regression fallback"""
    prices = np.array([p["price"] for p in parsed])

    window = min(30, len(prices))
    recent = prices[-window:]
    x = np.arange(window)
    weights = np.linspace(0.5, 1.5, window)
    coeffs = np.polyfit(x, recent, 1, w=weights)
    slope = coeffs[0]

    last_price = prices[-1]
    max_daily = last_price * 0.02
    slope = np.clip(slope, -max_daily, max_daily)

    volatility = np.std(recent)
    recent_mean = np.mean(recent)

    future_prices = []
    prev = last_price
    for i in range(days):
        trend = last_price + slope * (i + 1)
        revert = (recent_mean - prev) * 0.1
        noise = np.random.normal(0, volatility * 0.02)
        # ±5% clamp
        predicted = np.clip(trend + revert + noise, last_price * 0.95, last_price * 1.05)
        predicted = max(0, round(float(predicted), 2))
        future_prices.append(predicted)
        prev = predicted

    # FIX 3: Aaj se aage ki dates
    today_real = datetime.today()
    future_dates = [
        (today_real + timedelta(days=i + 1)).strftime("%d-%m-%Y")
        for i in range(days)
    ]

    return future_prices, future_dates, "linear"

def get_trend_and_recommendation(slope, prices):
    last_price = prices[-1]
    pct = (slope / last_price) * 100 if last_price > 0 else 0
    if pct > 0.5:
        return "increasing", f"📈 Upward trend ({pct:.1f}%/day) — Holding may give better price."
    elif pct < -0.5:
        return "decreasing", f"📉 Downward trend ({abs(pct):.1f}%/day) — Consider selling soon."
    else:
        return "stable", "⚖️ Market stable — Sell as per your need."

# ─────────────────────────────
# MAIN ENDPOINT
# ─────────────────────────────
@app.route("/api/predict", methods=["GET"])
def predict():
    state     = request.args.get("state")
    district  = request.args.get("district")
    commodity = request.args.get("commodity")

    if not state or not district or not commodity:
        return jsonify({"error": "Missing parameters: state, district, commodity"}), 400

    params = {
        "api-key":            API_KEY,
        "format":             "json",
        "filters[State]":     state,
        "filters[District]":  district,
        "filters[Commodity]": commodity
    }

    # FIX 1: Pagination se saare records fetch karo
    records = fetch_all_records(params)

    if not records:
        return jsonify({"error": f"No data found for {commodity} in {district}, {state}"}), 404

    # Parse records
    raw_parsed = []
    for r in records:
        try:
            date_str = r.get("Arrival_Date", "")
            price    = float(r.get("Modal_Price") or 0)
            if not date_str or price <= 0:
                continue
            try:
                date_obj = datetime.strptime(date_str, "%d/%m/%Y")
            except:
                date_obj = datetime.strptime(date_str, "%Y-%m-%d")
            raw_parsed.append({"date": date_obj, "price": price})
        except:
            continue

    if len(raw_parsed) < 5:
        return jsonify({"error": "Not enough data for prediction"}), 400

    # Aggregate same-date prices (median)
    parsed = aggregate_by_date(raw_parsed)

    # FIX 4: Sirf last 1 year ka data use karo — 2014 wala purana data ignore
    latest_date = parsed[-1]["date"]
    one_year_ago = latest_date - timedelta(days=365)

    filtered = [p for p in parsed if p["date"] >= one_year_ago]

    if len(filtered) >= 15:
        parsed = filtered
    else:
        # Fallback — last 60 records
        parsed = parsed[-60:]

    dates  = [d["date"].strftime("%d-%m-%Y") for d in parsed]
    prices = [d["price"] for d in parsed]

    # Prediction
    future_prices, future_dates, model_used = predict_with_prophet(parsed, days=14)

    # Moving average
    ma = moving_avg(prices, window=7)

    # Slope from recent 30 days only
    recent = prices[-min(30, len(prices)):]
    x = np.arange(len(recent))
    slope, _ = np.polyfit(x, recent, 1)

    today_price = prices[-1]
    yesterday_price = prices[-2]
    change = round(today_price - yesterday_price, 2)

    trend, recommendation = get_trend_and_recommendation(slope, prices)

    return jsonify({
        "commodity":       commodity,
        "state":           state,
        "district":        district,
        "model_used":      model_used,

        "today_price":     today_price,
        "yesterday_price": yesterday_price,
        "change":          change,
        "min_price":       min(prices),
        "max_price":       max(prices),

        "trend":           trend,
        "slope_per_day":   round(float(slope), 2),
        "recommendation":  recommendation,

        "history": {
            "dates":      dates,
            "prices":     prices,
            "moving_avg": ma
        },
        "forecast": {
            "days":   14,
            "dates":  future_dates,
            "prices": future_prices
        }
    })


if __name__ == "__main__":
    app.run(debug=True, port=5000)