import os
import json
from flask import jsonify
import requests
from dotenv import load_dotenv
from groq import Groq
from moviepy import ImageClip, AudioFileClip, concatenate_videoclips
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/videos", StaticFiles(directory="temp/video"), name="videos")

# Initialize API Clients
groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))
CLIPDROP_API_KEY = os.getenv("CLIPDROP_API_KEY")
SARVAM_API_KEY = os.getenv("SARVAM_API_KEY")


class VideoRequest(BaseModel):
    prompt: str


def generate_script(prompt):
    system_prompt = (
        "You are a scriptwriter for short videos. Your output MUST be a JSON array of scenes. "
        "Each scene object must have 'image_prompt' and 'voiceover_text'. "
        "Keep the script to 3 scenes."
    )

    response = groq_client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": prompt}
        ],
        response_format={"type": "json_object"}
    )

    content = response.choices[0].message.content
    return json.loads(content)


# def generate_image(prompt, index):
#     url = "https://clipdrop-api.co/text-to-image/v1"
#     headers = {"x-api-key": CLIPDROP_API_KEY}
#     files = {"prompt": (None, prompt)}

#     response = requests.post(url, headers=headers, files=files)

#     if response.ok:
#         path = f"temp/images/scene_{index}.png"
#         os.makedirs(os.path.dirname(path), exist_ok=True)
#         with open(path, "wb") as f:
#             f.write(response.content)
#         return path
#     return None


def generate_image(prompt, index):
    url = "https://clipdrop-api.co/text-to-image/v1"
    headers = {"x-api-key": CLIPDROP_API_KEY}
    files = {"prompt": (None, prompt)}

    response = requests.post(url, headers=headers, files=files)

    print("IMAGE STATUS:", response.status_code)

    if response.ok:
        path = f"temp/images/scene_{index}.png"
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "wb") as f:
            f.write(response.content)
        return path
    else:
        print("IMAGE ERROR RESPONSE:", response.text)
        return None

def generate_audio(text, index):
    url = "https://api.sarvam.ai/text-to-speech/stream"

    payload = {
        "text": text,
        "target_language_code": "en-IN",
        "speaker": "shubh",
        "model": "bulbul:v3",
        "pace": 1.0,
        "speech_sample_rate": 22050,
        "output_audio_codec": "mp3"
    }

    headers = {
        "api-subscription-key": SARVAM_API_KEY,
        "Content-Type": "application/json"
    }

    path = f"temp/audio/scene_{index}.mp3"
    os.makedirs(os.path.dirname(path), exist_ok=True)

    with requests.post(url, json=payload, headers=headers, stream=True) as response:
        if response.status_code == 200:
            with open(path, "wb") as f:
                for chunk in response.iter_content(chunk_size=8192):
                    if chunk:
                        f.write(chunk)
            return path
    return None


def create_video(scenes):
    clips = []

    # for i, scene in enumerate(scenes):
    #     img_path = generate_image(scene["image_prompt"], i)
    #     aud_path = generate_audio(scene["voiceover_text"], i)


    for i, scene in enumerate(scenes):
        print("Processing scene", i)

    img_path = generate_image(scene["image_prompt"], i)
    print("Image path:", img_path)

    aud_path = generate_audio(scene["voiceover_text"], i)
    print("Audio path:", aud_path)

    if img_path and aud_path:
            audio_clip = AudioFileClip(aud_path)
            image_clip = ImageClip(img_path).with_duration(audio_clip.duration)
            image_clip = image_clip.with_audio(audio_clip)
            image_clip = image_clip.resized(height=720)
            clips.append(image_clip)

    if not clips:
        return None

    output_dir = "temp/video"
    os.makedirs(output_dir, exist_ok=True)
    output_path = os.path.join(output_dir, "output.mp4")

    final_video = concatenate_videoclips(clips, method="compose")
    final_video.write_videofile(output_path, fps=24, codec="libx264", audio_codec="aac")

    return output_path


# @app.post("/generate-video")
# def generate_video(request: VideoRequest):
#     scenes = generate_script(request.prompt)

#     if not scenes:
#         raise HTTPException(status_code=500, detail="Script generation failed")

#     video_path = create_video(scenes)

#     if not video_path:
#         raise HTTPException(status_code=500, detail="Video generation failed")

#     return {
#     "video_url": f"/videos/{os.path.basename(video_path)}"
   
# }


@app.post("/generate-video")
def generate_video(request: VideoRequest):
    try:
        print("STEP 1: Generating script")
        scenes = generate_script(request.prompt)
        print("Scenes:", scenes)

        print("STEP 2: Creating video")
        video_path = create_video(scenes)
        print("Video path:", video_path)

        return {
            "video_url": f"/videos/{os.path.basename(video_path)}"
        }

    except Exception as e:
        print("🔥 ERROR OCCURRED:", str(e))
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))