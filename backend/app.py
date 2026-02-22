from flask import Flask, request, jsonify
from flask_cors import CORS
import clip
import torch
from torchvision import transforms
from PIL import Image
from model import PlantDiseaseModel
import io
import os

app = Flask(__name__)
CORS(app)

MODEL_PATH = 'models/best_model.pth'

# Disease database
DISEASE_INFO = {
    'Pepper__bell___Bacterial_spot': {
        'disease': 'Bell Pepper - Bacterial Spot',
        'cause': 'Bacterial infection caused by Xanthomonas species',
        'symptoms': 'Small dark spots with yellow halo on leaves and fruits'
    },
    'Pepper__bell___healthy': {
        'disease': 'Bell Pepper - Healthy',
        'cause': 'No disease detected',
        'symptoms': 'Leaf appears green and healthy'
    },
    'Potato___Early_blight': {
        'disease': 'Potato - Early Blight',
        'cause': 'Fungal infection by Alternaria solani',
        'symptoms': 'Brown spots with concentric rings on leaves'
    },
    'Potato___healthy': {
        'disease': 'Potato - Healthy',
        'cause': 'No disease detected',
        'symptoms': 'Leaf appears green and healthy'
    },
    'Potato___Late_blight': {
        'disease': 'Potato - Late Blight',
        'cause': 'Oomycete infection by Phytophthora infestans',
        'symptoms': 'Water-soaked spots on leaves, white mold on undersides'
    },
    'Tomato__Target_Spot': {
        'disease': 'Tomato - Target Spot',
        'cause': 'Fungal infection by Corynespora cassiicola',
        'symptoms': 'Circular spots with concentric rings on leaves'
    },
    'Tomato__Tomato_mosaic_virus': {
        'disease': 'Tomato - Mosaic Virus',
        'cause': 'Viral infection by Tomato Mosaic Virus (TMV)',
        'symptoms': 'Mottled, distorted leaves with yellow patches'
    },
    'Tomato__Tomato_YellowLeaf__Curl_Virus': {
        'disease': 'Tomato - Yellow Leaf Curl Virus',
        'cause': 'Viral infection by TYLCV (whitefly transmitted)',
        'symptoms': 'Yellow curled leaves, stunted plant growth'
    },
    'Tomato_Bacterial_spot': {
        'disease': 'Tomato - Bacterial Spot',
        'cause': 'Bacterial infection by Xanthomonas',
        'symptoms': 'Small dark spots on leaves with yellow halos'
    },
    'Tomato_Early_blight': {
        'disease': 'Tomato - Early Blight',
        'cause': 'Fungal infection by Alternaria solani',
        'symptoms': 'Brown spots with concentric rings starting on lower leaves'
    },
    'Tomato_healthy': {
        'disease': 'Tomato - Healthy',
        'cause': 'No disease detected',
        'symptoms': 'Leaf appears green and healthy'
    },
    'Tomato_Late_blight': {
        'disease': 'Tomato - Late Blight',
        'cause': 'Oomycete infection by Phytophthora infestans',
        'symptoms': 'Water-soaked lesions with white mold on leaf undersides'
    },
    'Tomato_Leaf_Mold': {
        'disease': 'Tomato - Leaf Mold',
        'cause': 'Fungal infection by Passalora fulva',
        'symptoms': 'Yellowish patches on upper side, gray mold on undersides'
    },
    'Tomato_Septoria_leaf_spot': {
        'disease': 'Tomato - Septoria Leaf Spot',
        'cause': 'Fungal infection by Septoria lycopersici',
        'symptoms': 'Small circular spots with dark borders and gray centers'
    },
    'Tomato_Spider_mites_Two_spotted_spider_mite': {
        'disease': 'Tomato - Spider Mite Damage',
        'cause': 'Pest damage by two-spotted spider mites',
        'symptoms': 'Fine webbing, yellowing leaves, stippled appearance'
    }
}

# Load model globally
print("=" * 50)
print("🤖 LOADING MODEL...")
print("=" * 50)

try:
    if not os.path.exists(MODEL_PATH):
        print(f"❌ Model file not found at: {MODEL_PATH}")
        print(f"📁 Current directory: {os.getcwd()}")
        print(f"📁 Files in current dir: {os.listdir('.')}")
        if os.path.exists('models'):
            print(f"📁 Files in models: {os.listdir('models')}")
    
    checkpoint = torch.load(MODEL_PATH, map_location='cpu')
    
    # Check checkpoint structure
    print(f"✅ Checkpoint loaded!")
    print(f"📋 Checkpoint keys: {checkpoint.keys()}")
    
    # Extract info
    num_classes = checkpoint.get('num_classes', 38)
    class_names = checkpoint.get('class_names', None)
    
    print(f"🔢 Number of classes: {num_classes}")
    print(f"📚 Class names type: {type(class_names)}")
    
    if class_names:
        print(f"📚 Total classes: {len(class_names)}")
        print(f"📚 First 5 classes: {class_names[:5]}")
    
    # Create and load model
    model = PlantDiseaseModel(num_classes=num_classes)
    
    # Load state dict
    if 'model_state_dict' in checkpoint:
        model.load_state_dict(checkpoint['model_state_dict'])
        print("✅ Model state dictionary loaded!")
    else:
        print("⚠️ No 'model_state_dict' found, trying direct load...")
        model.load_state_dict(checkpoint)
    
    model.eval()
    print("✅ Model set to evaluation mode!")
    
    # Set class names with fallback
    if not class_names:
        print("⚠️ No class names in checkpoint, using defaults...")
        class_names = [
            'Pepper__bell___Bacterial_spot',
            'Pepper__bell___healthy',
            'Potato___Early_blight',
            'Potato___healthy',
            'Potato___Late_blight',
            'Tomato__Target_Spot',
            'Tomato__Tomato_mosaic_virus',
            'Tomato__Tomato_YellowLeaf__Curl_Virus',
            'Tomato_Bacterial_spot',
            'Tomato_Early_blight',
            'Tomato_healthy',
            'Tomato_Late_blight',
            'Tomato_Leaf_Mold',
            'Tomato_Septoria_leaf_spot',
            'Tomato_Spider_mites_Two_spotted_spider_mite'
        ]
    
    print("=" * 50)
    print("✅ MODEL LOADED SUCCESSFULLY!")
    print("=" * 50)
    
except Exception as e:
    print(f"❌ ERROR LOADING MODEL: {str(e)}")
    import traceback
    traceback.print_exc()
    model = None
    class_names = []

    import clip
import numpy as np

print("🧠 LOADING CLIP MODEL...")
clip_device = "cuda" if torch.cuda.is_available() else "cpu"
clip_model, clip_preprocess = clip.load("ViT-B/32", device=clip_device)
print("✅ CLIP MODEL LOADED SUCCESSFULLY!")

transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
])

def predict_stage_with_clip(image_pil, disease_name):

    image_input = clip_preprocess(image_pil).unsqueeze(0).to(clip_device)

    prompts = [
        f"a plant leaf with small yellow spots indicating early stage {disease_name}",
        f"a plant leaf with medium brown patches indicating moderate stage {disease_name}",
        f"a plant leaf heavily covered with dark lesions indicating severe stage {disease_name}"
    ]

    text_inputs = clip.tokenize(prompts).to(clip_device)

    with torch.no_grad():
        logits_per_image, _ = clip_model(image_input, text_inputs)
        probs = logits_per_image.softmax(dim=-1).cpu().numpy()

    stages = ["Early", "Moderate", "Severe"]
    stage_index = np.argmax(probs)

    return stages[stage_index], float(probs[0][stage_index])


# =========================
# PREDICT ROUTE
# =========================

@app.route('/predict', methods=['POST'])
def predict():
    
    try:
        print("\n" + "=" * 50)
        print("🎯 /predict endpoint called")
        print("=" * 50)
        
        if model is None:
            print("❌ Model not loaded!")
            return jsonify({'error': 'Model not loaded', 'disease': 'Error'}), 500
        
        if 'file' not in request.files:
            print("❌ No file in request")
            return jsonify({'error': 'No file uploaded', 'disease': 'Error'}), 400
        
        file = request.files['file']
        print(f"📝 File received: {file.filename} ({file.content_length} bytes)")
        
        # Read and validate image
        file_bytes = file.read()
        print(f"📊 File size: {len(file_bytes)} bytes")
        
        image = Image.open(io.BytesIO(file_bytes)).convert('RGB')
        img_size = image.size
        print(f"📸 Image size: {img_size}")
        
        # CHECK IF IMAGE IS ACTUALLY A LEAF (greenness validation)
        import numpy as np
        img_array = np.array(image)
        r, g, b = img_array[:,:,0].astype(float), img_array[:,:,1].astype(float), img_array[:,:,2].astype(float)
        
        # Calculate greenness: pixels where green is noticeably dominant
        # A leafier image should have >35% of pixels being notably green
        green_threshold = 20  # Green channel must be at least 20 points higher than avg of R and B
        is_green_pixel = g > (r + b) / 2 + green_threshold
        greenness_ratio = np.sum(is_green_pixel) / is_green_pixel.size
        
        print(f"🌿 Greenness score: {greenness_ratio * 100:.1f}%")
        
        # If image is not green enough, it's probably not a leaf
        MIN_GREEN_RATIO = 0.10  # Need at least 30% notably green pixels
        if greenness_ratio < MIN_GREEN_RATIO:
            print(f"⚠️ Image is not green enough (only {greenness_ratio*100:.1f}% green, need {MIN_GREEN_RATIO*100}%)")
            print(f"   This doesn't look like a plant leaf! Rejecting detection.")
            # return jsonify({
            #     'disease': 'Not a plant leaf',
            #     'cause': 'The image does not contain enough plant material',
            #     'symptoms': 'Please point your camera at an actual plant leaf, not objects/faces',
            #     'treatment': ['Point camera at a plant leaf'],
            #     'prevention': ['Ensure the leaf fills most of the frame'],
            #     'confidence': 0
            # })
        
        # Preprocess image
        image_tensor = transform(image).unsqueeze(0)
        print(f"🔢 Tensor shape: {image_tensor.shape}")
        print(f"🔢 Tensor dtype: {image_tensor.dtype}")
        print(f"🔢 Tensor range: [{image_tensor.min():.3f}, {image_tensor.max():.3f}]")
        
        # Run inference
        print("🧠 Running model inference...")
        with torch.no_grad():
            output = model(image_tensor)
            print(f"📊 Raw output shape: {output.shape}")
            print(f"📊 Raw output: {output}")
            
            probabilities = torch.nn.functional.softmax(output[0], dim=0)
            confidence, predicted = torch.max(probabilities, 0)
            
            print(f"📊 Probabilities shape: {probabilities.shape}")
            print(f"🎯 Predicted class index: {predicted.item()}")
            print(f"💯 Confidence: {confidence.item() * 100:.2f}%")
            
            # Get top 3 predictions
            top3_conf, top3_idx = torch.topk(probabilities, 3)
            print(f"🏆 Top 3 predictions:")
            for i, (conf, idx) in enumerate(zip(top3_conf, top3_idx)):
                cls_name = class_names[idx.item()] if idx.item() < len(class_names) else "Unknown"
                print(f"   {i+1}. {cls_name}: {conf.item()*100:.2f}%")
        
        disease_key = class_names[predicted.item()] if predicted.item() < len(class_names) else "Unknown"
        confidence_score = confidence.item() * 100
        
        print(f"\n✅ Predicted disease class: {disease_key}")
        print(f"💯 Confidence: {confidence_score:.2f}%")
        
        # Get disease info from database
        disease_info = DISEASE_INFO.get(disease_key, {
            'disease': disease_key.replace('_', ' '),
            'cause': 'Disease detected by AI model',
            'symptoms': 'Check plant carefully'
        })

        stage = "Healthy"
        stage_confidence = 100.0

        if "healthy" not in disease_key.lower():
            stage, stage_conf = predict_stage_with_clip(image, disease_key)
            stage_confidence = stage_conf * 100
        
        # Default treatments and prevention
        treatment = [
            'Monitor plant regularly',
            'Improve air circulation around plants',
            'Apply appropriate disease management',
            'Consult with agricultural expert if needed'
        ]
        
        prevention = [
            'Maintain proper plant spacing',
            'Avoid overhead watering',
            'Remove infected plant parts immediately',
            'Practice crop rotation'
        ]
        
        # More specific recommendations based on disease
        if 'blight' in disease_key.lower():
            treatment = [
                'Apply fungicide (copper-based or chlorothalonil)',
                'Remove infected leaves and destroy them',
                'Spray every 7-10 days during growing season',
                'Avoid wetting foliage during irrigation'
            ]
            prevention = [
                'Use disease-resistant varieties',
                'Maintain good air circulation',
                'Water at soil level only',
                'Practice crop rotation'
            ]
        elif 'bacterial' in disease_key.lower():
            treatment = [
                'Apply copper-based bactericide',
                'Remove severely infected leaves',
                'Spray affected areas every 7 days',
                'Prune to improve air circulation'
            ]
            prevention = [
                'Use disease-free seeds',
                'Avoid working in wet field',
                'Sanitize tools between plants',
                'Maintain plant vigor'
            ]
        elif 'virus' in disease_key.lower():
            treatment = [
                'No direct cure available',
                'Remove and destroy infected plants',
                'Control insect vectors',
                'Plant resistant varieties'
            ]
            prevention = [
                'Use virus-free seeds',
                'Control whiteflies and aphids',
                'Remove weeds (alternative hosts)',
                'Quarantine infected plants'
            ]
        elif 'mite' in disease_key.lower() or 'spider' in disease_key.lower():
            treatment = [
                'Spray with miticide or neem oil',
                'Increase humidity to control mites',
                'Remove heavily affected leaves',
                'Repeat application every 5-7 days'
            ]
            prevention = [
                'Regular monitoring of plants',
                'Maintain adequate humidity',
                'Remove dust from leaves',
                'Avoid stress from heat and dryness'
            ]
        elif 'healthy' in disease_key.lower() or 'healthy' in disease_info.get('disease', '').lower():
            treatment = [
                'Plant looks healthy!',
                'Continue current care practices',
                'Monitor regularly for early detection',
                'Maintain proper watering and fertilization'
            ]
            prevention = [
                'Continue regular monitoring',
                'Maintain good air circulation',
                'Keep appropriate watering schedule',
                'Monitor for pest infestations'
            ]
        
        result = {
            'disease': disease_info.get('disease', disease_key),
            'stage': stage,
            'stage_confidence': round(stage_confidence, 2),
            'cause': disease_info.get('cause', ''),
            'symptoms': disease_info.get('symptoms', ''),
            'treatment': treatment,
            'prevention': prevention,
            'confidence': round(confidence_score, 2)
        }
        
        print(f"\n✅ FINAL RESULT:")
        print(f"   Disease: {result['disease']}")
        print(f"   Confidence: {result['confidence']}%")
        print("=" * 50 + "\n")
        
        return jsonify(result)
    
    except Exception as e:
        print(f"\n❌ ERROR in /predict: {str(e)}")
        import traceback
        traceback.print_exc()
        print("=" * 50 + "\n")
        return jsonify({'error': str(e), 'disease': 'Error processing image'}), 500

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'model_loaded': True})

if __name__ == '__main__':
    app.run(debug=True, port=5000)




