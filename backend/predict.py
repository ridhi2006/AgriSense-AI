import torch
from torchvision import transforms
from PIL import Image
from model import PlantDiseaseModel
import json

MODEL_PATH = 'models/best_model.pth'

def load_model():
    checkpoint = torch.load(MODEL_PATH, map_location='cpu')
    num_classes = checkpoint['num_classes']
    
    model = PlantDiseaseModel(num_classes=num_classes)
    model.load_state_dict(checkpoint['model_state_dict'])
    model.eval()
    
    return model, checkpoint['class_names']

def predict_image(image_path):
    model, class_names = load_model()
    
    transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
    ])
    
    image = Image.open(image_path).convert('RGB')
    image_tensor = transform(image).unsqueeze(0)
    
    with torch.no_grad():
        output = model(image_tensor)
        probabilities = torch.nn.functional.softmax(output[0], dim=0)
        confidence, predicted = torch.max(probabilities, 0)
    
    disease = class_names[predicted.item()]
    confidence_score = confidence.item() * 100
    
    return {
        'disease': disease,
        'confidence': f'{confidence_score:.2f}%'
    }

if __name__ == '__main__':
    # Test karo
    result = predict_image('test_image.jpg')
    print(result)