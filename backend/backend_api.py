from flask import Flask, request, jsonify
from flask_cors import CORS
import base64
import os
import sqlite3
from datetime import datetime
import traceback
import firebase_admin
from firebase_admin import credentials, messaging
from dotenv import load_dotenv
from huggingface_hub import InferenceClient

app = Flask(__name__)

# Load environment variables
load_dotenv()

# Hugging Face Inference Providers (CogVideoX)
HF_VIDEO_MODEL = os.getenv("HF_VIDEO_MODEL", "zai-org/CogVideoX-2b")
HF_TOKEN = os.getenv("HF_TOKEN")
hf_client = InferenceClient(model=HF_VIDEO_MODEL, token=HF_TOKEN) if HF_TOKEN else None

# CORS Configuration
CORS(app, resources={r"/*": {
    "origins": ["http://localhost:*", "http://127.0.0.1:*"],
    "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    "allow_headers": ["Content-Type", "Authorization"],
    "supports_credentials": True
}})

# Initialize Firebase Admin SDK
try:
    cred = credentials.Certificate('firebase_key.json')
    firebase_admin.initialize_app(cred)
    print("✅ Firebase Admin SDK initialized")
except Exception as e:
    print(f"⚠️ Firebase initialization error: {e}")

# Device tokens storage (in-memory, better to use DB)
device_tokens = {}

# ================= DATABASE =================
def init_db():
    try:
        conn = sqlite3.connect('price_alerts.db')
        c = conn.cursor()
        c.execute('''CREATE TABLE IF NOT EXISTS alerts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            mobile TEXT NOT NULL,
            state TEXT NOT NULL,
            commodity TEXT NOT NULL,
            min_price REAL NOT NULL,
            max_price REAL NOT NULL,
            current_price REAL,
            min_triggered BOOLEAN DEFAULT 0,
            max_triggered BOOLEAN DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )''')
        conn.commit()
        conn.close()
        print("✅ Database initialized")
    except Exception as e:
        print(f"❌ Database error: {e}")

# Initialize database
init_db()

# ================= BASIC ROUTES =================

@app.route('/', methods=['GET'])
def home():
    """List all available routes"""
    routes = []
    for rule in app.url_map.iter_rules():
        routes.append({
            "endpoint": rule.endpoint,
            "methods": list(rule.methods),
            "path": str(rule)
        })
    return jsonify({
        "message": "Backend API is running",
        "routes": routes
    })

@app.route('/ping', methods=['GET'])
def ping():
    """Simple ping endpoint"""
    print("🏓 Ping received")
    return "PONG", 200

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    try:
        print("🏥 Health check called")
        response = {
            "status": "running",
            "tokens": len(device_tokens),
            "timestamp": datetime.now().isoformat()
        }
        print(f"✅ Returning: {response}")
        return jsonify(response), 200
    except Exception as e:
        print(f"❌ Health check error: {e}")
        traceback.print_exc()
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/test', methods=['GET'])
def test():
    """Test endpoint"""
    print("🧪 Test endpoint called")
    return jsonify({"message": "Backend is working!"}), 200

# ================= VIDEO GENERATION =================

@app.route('/generate-video', methods=['POST'])
def generate_video():
    """Generate video using Hugging Face Inference Providers"""
    try:
        if not hf_client:
            return jsonify({"error": "HF_TOKEN not configured in backend/.env"}), 500

        data = request.json or {}
        prompt = data.get("text")
        if not prompt or len(prompt.strip()) < 3:
            return jsonify({"error": "Invalid prompt"}), 400

        video = hf_client.text_to_video(prompt=prompt)

        if isinstance(video, (bytes, bytearray)):
            b64 = base64.b64encode(video).decode("utf-8")
            return jsonify({"result": f"data:video/mp4;base64,{b64}"}), 200

        return jsonify({"result": video}), 200
    except Exception as e:
        print(f"❌ Video generation error: {e}")
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

# ================= TOKEN MANAGEMENT =================

@app.route('/save-token', methods=['POST'])
def save_token():
    """Save FCM token for user"""
    try:
        data = request.json
        user_id = data.get("user_id")
        token = data.get("token")
        
        if user_id and token:
            device_tokens[user_id] = token
            print(f"✅ Token saved for user {user_id}: {token[:20]}...")
        return jsonify({"status": "token saved"}), 200
    except Exception as e:
        print(f"❌ Token save error: {e}")
        return jsonify({"error": str(e)}), 500

# ================= ALERTS ROUTES =================

@app.route('/alerts', methods=['POST'])
def create_alert():
    """Create new price alert"""
    try:
        data = request.json
        print(f"📝 Creating alert: {data}")
        
        # Validate required fields
        required_fields = ['user_id', 'mobile', 'state', 'commodity', 'min_price', 'max_price']
        missing_fields = [field for field in required_fields if field not in data]
        if missing_fields:
            return jsonify({"error": f"Missing fields: {', '.join(missing_fields)}"}), 400
        
        conn = sqlite3.connect('price_alerts.db')
        c = conn.cursor()
        c.execute('''INSERT INTO alerts 
            (user_id, mobile, state, commodity, min_price, max_price, current_price)
            VALUES (?, ?, ?, ?, ?, ?, ?)''',
            (data['user_id'], data['mobile'], data['state'], data['commodity'],
             data['min_price'], data['max_price'], data.get('current_price')))
        conn.commit()
        alert_id = c.lastrowid
        conn.close()
        
        print(f"✅ Alert created with ID: {alert_id}")
        return jsonify({'success': True, 'alert_id': alert_id}), 200
    except Exception as e:
        print(f"❌ Create alert error: {e}")
        print(f"Request data: {request.json}")
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

@app.route('/alerts/list', methods=['GET'])
def get_alerts():
    """Get all alerts for a user"""
    try:
        user_id = request.args.get('user_id')
        print(f"📋 Fetching alerts for user: {user_id}")
        
        conn = sqlite3.connect('price_alerts.db')
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        c.execute('SELECT * FROM alerts WHERE user_id=? ORDER BY created_at DESC', (user_id,))
        rows = c.fetchall()
        conn.close()
        
        alerts = [dict(row) for row in rows]
        print(f"✅ Found {len(alerts)} alerts")
        return jsonify({'alerts': alerts}), 200
    except Exception as e:
        print(f"❌ Get alerts error: {e}")
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

@app.route('/alerts/<int:alert_id>/trigger', methods=['PUT'])
def trigger_alert(alert_id):
    """Trigger an alert"""
    try:
        data = request.json
        trigger_type = data.get('type')
        current_price = data.get('current_price')
        print(f"⚡ Triggering alert {alert_id}: {trigger_type} @ ₹{current_price}")

        conn = sqlite3.connect('price_alerts.db')
        c = conn.cursor()

        if trigger_type == 'min':
            c.execute('UPDATE alerts SET min_triggered=1, current_price=? WHERE id=?',
                      (current_price, alert_id))
            print("📉 Min price triggered")
        elif trigger_type == 'max':
            c.execute('UPDATE alerts SET max_triggered=1, current_price=? WHERE id=?',
                      (current_price, alert_id))
            print("📈 Max price triggered")

        conn.commit()
        conn.close()
        print("✅ Alert triggered successfully")
        return jsonify({'success': True}), 200
    except Exception as e:
        print(f"❌ Trigger alert error: {e}")
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

@app.route('/alerts/<int:alert_id>', methods=['DELETE'])
def delete_alert(alert_id):
    """Delete an alert"""
    try:
        print(f"🗑️ Deleting alert: {alert_id}")
        conn = sqlite3.connect('price_alerts.db')
        c = conn.cursor()
        c.execute('DELETE FROM alerts WHERE id=?', (alert_id,))
        conn.commit()
        conn.close()
        print("✅ Alert deleted")
        return jsonify({'success': True}), 200
    except Exception as e:
        print(f"❌ Delete alert error: {e}")
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

@app.route('/alerts/<int:alert_id>/reset', methods=['PUT'])
def reset_alert(alert_id):
    """Reset alert triggers"""
    try:
        print(f"🔄 Resetting alert: {alert_id}")
        conn = sqlite3.connect('price_alerts.db')
        c = conn.cursor()
        c.execute('UPDATE alerts SET min_triggered=0, max_triggered=0 WHERE id=?', (alert_id,))
        conn.commit()
        conn.close()
        print("✅ Alert reset")
        return jsonify({'success': True}), 200
    except Exception as e:
        print(f"❌ Reset alert error: {e}")
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

@app.route('/send-sms', methods=['POST'])
def send_sms():
    """Send push notification instead of SMS"""
    try:
        data = request.json
        user_id = data.get('user_id')
        message_text = data.get('message')
        
        # Get user's FCM token
        token = device_tokens.get(user_id)
        
        if not token:
            print(f"⚠️ No FCM token found for user {user_id}")
            return jsonify({'success': False, 'message': 'No device token'}), 404
        
        # Send push notification
        message = messaging.Message(
            notification=messaging.Notification(
                title='🔔 Price Alert',
                body=message_text,
            ),
            token=token,
        )
        
        response = messaging.send(message)
        print(f"📩 Push notification sent: {response}")
        return jsonify({'success': True, 'message': 'Notification sent', 'response': response}), 200
    except Exception as e:
        print(f"❌ Notification error: {e}")
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

# ================= TRANSLATION ROUTES =================

# Translation function using Google Translate API (free, no API key needed)
def translate_text(text, target_language, source_language='en'):
    """Translate text using Google Translate"""
    try:
        # Using google_trans_new (free, no API key)
        import google_trans_new
        translator = google_trans_new.Google()
        translated = translator.translate(text, lang_tgt=target_language)
        if translated:
            return translated
    except Exception as e:
        print(f"⚠️ google_trans_new error: {e}")

    # Fallback: LibreTranslate public endpoint
    try:
        import requests
        payload = {
            "q": text,
            "source": source_language or "auto",
            "target": target_language,
            "format": "text",
        }
        resp = requests.post("https://libretranslate.de/translate", json=payload, timeout=20)
        if resp.ok:
            data = resp.json()
            return data.get("translatedText", text)
    except Exception as e:
        print(f"⚠️ LibreTranslate error: {e}")

    # Fallback: MyMemory public API
    try:
        import requests
        import urllib.parse
        q = urllib.parse.quote(text)
        src = source_language if source_language and source_language != "auto" else "en"
        langpair = f"{src}|{target_language}"
        url = f"https://api.mymemory.translated.net/get?q={q}&langpair={langpair}"
        resp = requests.get(url, timeout=20)
        if resp.ok:
            data = resp.json()
            translated = data.get("responseData", {}).get("translatedText")
            if translated:
                return translated
    except Exception as e:
        print(f"⚠️ MyMemory error: {e}")

    return text

@app.route('/translate', methods=['POST'])
def translate():
    """
    Translate text to target language
    Request body:
    {
        "text": "Hello world",
        "target_language": "es",
        "source_language": "en" (optional, default: "en")
    }
    """
    try:
        data = request.json
        text = data.get('text', '').strip()
        target_language = data.get('target_language', 'en').lower()
        source_language = data.get('source_language', 'en').lower()
        
        if not text:
            return jsonify({"error": "Text is required"}), 400
        
        if target_language == source_language:
            return jsonify({"translated_text": text}), 200
        
        translated_text = translate_text(text, target_language, source_language)
        print(f"✅ Translated '{text[:50]}...' to {target_language}")
        return jsonify({"translated_text": translated_text}), 200
            
    except Exception as e:
        print(f"❌ Translation error: {e}")
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

@app.route('/translate-batch', methods=['POST'])
def translate_batch():
    """
    Translate multiple texts at once
    Request body:
    {
        "texts": ["Hello", "World"],
        "target_language": "es",
        "source_language": "en" (optional, default: "en")
    }
    """
    try:
        data = request.json
        texts = data.get('texts', [])
        target_language = data.get('target_language', 'en').lower()
        source_language = data.get('source_language', 'en').lower()
        
        if not texts or not isinstance(texts, list):
            return jsonify({"error": "Texts array is required"}), 400
        
        if target_language == source_language:
            return jsonify({"translated_texts": texts}), 200
        
        translated_texts = []
        for text in texts:
            if text.strip():
                translated_texts.append(translate_text(text, target_language, source_language))
            else:
                translated_texts.append(text)

        print(f"✅ Translated {len(texts)} texts to {target_language}")
        return jsonify({"translated_texts": translated_texts}), 200
            
    except Exception as e:
        print(f"❌ Batch translation error: {e}")
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

@app.route('/supported-languages', methods=['GET'])
def supported_languages():
    """Get list of all supported languages"""
    languages = {
        'en': 'English',
        'es': 'Español',
        'fr': 'Français',
        'de': 'Deutsch',
        'it': 'Italiano',
        'pt': 'Português',
        'ru': 'Русский',
        'ja': '日本語',
        'zh': '中文',
        'ko': '한국어',
        'hi': 'हिन्दी',
        'bn': 'বাংলা',
        'ar': 'العربية',
        'tr': 'Türkçe',
        'nl': 'Nederlands',
        'pl': 'Polski',
        'sv': 'Svenska',
        'vi': 'Tiếng Việt',
        'th': 'ไทย',
        'id': 'Bahasa Indonesia',
        'fil': 'Filipino',
        'uk': 'Українська',
        'he': 'עברית',
        'el': 'Ελληνικά',
        'hu': 'Magyar',
        'cs': 'Čeština',
        'ro': 'Română',
        'da': 'Dansk',
        'fi': 'Suomi',
        'no': 'Norsk',
        'sq': 'Shqip',
        'bg': 'Български',
        'hr': 'Hrvatski',
        'sr': 'Српски',
        'sk': 'Slovenčina',
        'sl': 'Slovenščina',
        'et': 'Eesti',
        'lv': 'Latviešu',
        'lt': 'Lietuvių',
        'fa': 'فارسی',
        'ur': 'اردو',
        'ta': 'தமிழ்',
        'te': 'తెలుగు',
        'ml': 'മലയാളം',
        'kn': 'ಕನ್ನಡ',
        'mr': 'मराठी',
        'gu': 'ગુજરાતી',
        'pa': 'ਪੰਜਾਬੀ',
    }
    return jsonify({"languages": languages}), 200

# ================= ERROR HANDLERS =================

@app.errorhandler(404)
def not_found(error):
    print(f"❌ 404 Error: {request.url}")
    return jsonify({"error": "Route not found", "url": request.url}), 404

@app.errorhandler(500)
def internal_error(error):
    print(f"❌ 500 Error: {error}")
    return jsonify({"error": "Internal server error"}), 500

# ================= RUN SERVER =================

if __name__ == '__main__':
    print("=" * 50)
    print("🚀 Starting Flask Backend Server")
    print("=" * 50)
    print("📍 Server: http://127.0.0.1:5002")
    print("🏓 Ping: http://127.0.0.1:5002/ping")
    print("🏥 Health: http://127.0.0.1:5002/health")
    print("🧪 Test: http://127.0.0.1:5002/test")
    print("📋 Routes: http://127.0.0.1:5002/")
    print("=" * 50)
    app.run(debug=True, host='0.0.0.0', port=5002)