from http import client

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import os
import uuid
from datetime import datetime
from dotenv import load_dotenv
import requests
import time
import io
import base64
from huggingface_hub import InferenceClient
import torch
from diffusers import DiffusionPipeline
from generate import create_video
app = Flask(__name__)
CORS(app, 
     resources={r"/*": {
         "origins": "*",
         "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
         "allow_headers": ["Content-Type", "Authorization"],
         "supports_credentials": True
     }})

load_dotenv()

HF_TOKEN = os.getenv("HF_TOKEN")
HF_TEXT_TO_VIDEO_MODEL = os.getenv("HF_TEXT_TO_VIDEO_MODEL", "Wan-AI/Wan2.2-TI2V-5B")
API_URL = f"https://router.huggingface.co/models/{HF_TEXT_TO_VIDEO_MODEL}"

# In-memory storage for generated videos
videos_db = {}
def query_huggingface_api(payload, prompt):
    url = "https://api.vyro.ai/v2/video/text-to-video"

    headers = {
        "Authorization": f"Bearer vk-b3DjEPEoMb01URH90YUgiDXiO3W5rYsoArqzYBH6CdPu5"
    }

    # curl me --form use hua tha, isliye data= use karenge (not json=)
    data = {
        "style": "kling-1.0-pro",
        "prompt": prompt
    }

    try:
        response = requests.post(
            url,
            headers=headers,
            data=data,
            timeout=300
        )

        print(f"📡 Vyro Status Code: {response.status_code}")

        response.raise_for_status()

        return response  # raw response (video binary)

    except requests.exceptions.RequestException as e:
        print(f"❌ Vyro API Error: {str(e)}")
        raise Exception(f"Vyro API request failed: {str(e)}")

@app.route("/health", methods=["GET"])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "service": "Text-to-Video 3D API",
        "model": HF_TEXT_TO_VIDEO_MODEL
    }), 200

@app.route("/api/text-to-video/generate", methods=["POST", "OPTIONS"])

@app.route("/api/text-to-video/download/<video_id>", methods=["GET"])
def download_video(video_id):
    """Download generated video"""
    try:
        if video_id not in videos_db:
            return jsonify({
                "success": False,
                "error": "Video not found"
            }), 404
        
        video_info = videos_db[video_id]
        video_data = video_info["video_data"]
        
        return send_file(
            io.BytesIO(video_data),
            mimetype='video/mp4',
            as_attachment=True,
            download_name=f'generated_video_{video_id[:8]}.mp4'
        )
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route("/api/text-to-video/history", methods=["GET"])
def get_history():
    """Get all generated videos"""
    try:
        history = []
        for video_id, info in videos_db.items():
            history.append({
                "video_id": info["video_id"],
                "prompt": info["prompt"],
                "num_frames": info["num_frames"],
                "fps": info["fps"],
                "size_bytes": info["size_bytes"],
                "created_at": info["created_at"],
                "download_url": f"/api/text-to-video/download/{video_id}"
            })
        
        # Sort by created_at descending
        history.sort(key=lambda x: x["created_at"], reverse=True)
        
        return jsonify({
            "success": True,
            "videos": history,
            "total": len(history)
        }), 200
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route("/api/text-to-video/delete/<video_id>", methods=["DELETE", "OPTIONS"])
def delete_video(video_id):
    """Delete a generated video"""
    if request.method == "OPTIONS":
        return jsonify({"success": True}), 200
    
    try:
        if video_id not in videos_db:
            return jsonify({
                "success": False,
                "error": "Video not found"
            }), 404
        
        del videos_db[video_id]
        
        return jsonify({
            "success": True,
            "message": "Video deleted successfully"
        }), 200
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

if __name__ == "__main__":
    print(f"🚀 Starting Text-to-Video 3D API Server")
    print(f"📦 Model: {HF_TEXT_TO_VIDEO_MODEL}")
    print(f"🔑 Token configured: {'Yes' if HF_TOKEN else 'No'}")
    print(f"🌐 Server running on http://0.0.0.0:5004")
    app.run(host="0.0.0.0", port=5004, debug=True)


