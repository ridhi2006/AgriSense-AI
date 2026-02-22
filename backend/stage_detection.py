import torch
import clip
import numpy as np
from PIL import Image

# Device select karo
device = "cuda" if torch.cuda.is_available() else "cpu"

# Model load karo (sirf ek baar)
model, preprocess = clip.load("ViT-B/32", device=device)

# Image load karo
image = preprocess(Image.open("../frontend/crop-doctor-ai-main/public/leaf.jpg")).unsqueeze(0).to(device)
# Prompts define karo
text_prompts = [
    "a leaf with early stage disease",
    "a leaf with moderate stage disease",
    "a leaf with severe stage disease"
]

text = clip.tokenize(text_prompts).to(device)

# Prediction
with torch.no_grad():
    logits_per_image, _ = model(image, text)
    probs = logits_per_image.softmax(dim=-1).cpu().numpy()

# Stage detection
stage_index = np.argmax(probs)
predicted_stage = text_prompts[stage_index]

print("Stage probabilities:", probs)
print("Predicted Stage:", predicted_stage)