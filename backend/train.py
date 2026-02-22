import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader
from torchvision import datasets, transforms
from model import PlantDiseaseModel
import os

# Configuration
BATCH_SIZE = 32
EPOCHS = 25
LEARNING_RATE = 0.001
DATA_DIR = '../ml/PlantVillage_split'
MODEL_SAVE_PATH = 'models/best_model.pth'

# Data augmentation and normalization
train_transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.RandomHorizontalFlip(),
    transforms.RandomRotation(10),
    transforms.ColorJitter(brightness=0.2, contrast=0.2, saturation=0.2),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
])

val_transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
])

def train_model():
    print("🚀 Starting PlantVillage Disease Detection Training...")
    print("=" * 70)
    
    # Load dataset
    train_dataset = datasets.ImageFolder(
        root=os.path.join(DATA_DIR, 'train'),
        transform=train_transform
    )
    
    val_dataset = datasets.ImageFolder(
        root=os.path.join(DATA_DIR, 'val'),
        transform=val_transform
    )
    
    train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True, num_workers=0)
    val_loader = DataLoader(val_dataset, batch_size=BATCH_SIZE, shuffle=False, num_workers=0)
    
    # Initialize model
    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    num_classes = len(train_dataset.classes)
    
    print(f"\n📊 Dataset Information:")
    print(f"   • Number of classes: {num_classes}")
    print(f"   • Training images: {len(train_dataset)}")
    print(f"   • Validation images: {len(val_dataset)}")
    print(f"   • Device: {device}")
    print(f"   • Batch size: {BATCH_SIZE}")
    print(f"   • Epochs: {EPOCHS}")
    print("=" * 70)
    
    model = PlantDiseaseModel(num_classes=num_classes).to(device)
    
    # Loss and optimizer
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(model.parameters(), lr=LEARNING_RATE)
    scheduler = optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode='min', patience=3, factor=0.5)
    
    best_val_acc = 0.0
    
    for epoch in range(EPOCHS):
        # Training phase
        model.train()
        train_loss = 0.0
        train_correct = 0
        train_total = 0
        
        print(f"\n📈 Epoch [{epoch+1}/{EPOCHS}] - Training...")
        
        for batch_idx, (images, labels) in enumerate(train_loader):
            images, labels = images.to(device), labels.to(device)
            
            optimizer.zero_grad()
            outputs = model(images)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()
            
            train_loss += loss.item()
            _, predicted = outputs.max(1)
            train_total += labels.size(0)
            train_correct += predicted.eq(labels).sum().item()
            
            if (batch_idx + 1) % 20 == 0:
                current_acc = 100. * train_correct / train_total
                print(f'   Batch [{batch_idx+1}/{len(train_loader)}] | Loss: {loss.item():.4f} | Acc: {current_acc:.2f}%')
        
        # Validation phase
        model.eval()
        val_loss = 0.0
        val_correct = 0
        val_total = 0
        
        print(f"📊 Epoch [{epoch+1}/{EPOCHS}] - Validating...")
        
        with torch.no_grad():
            for images, labels in val_loader:
                images, labels = images.to(device), labels.to(device)
                outputs = model(images)
                loss = criterion(outputs, labels)
                
                val_loss += loss.item()
                _, predicted = outputs.max(1)
                val_total += labels.size(0)
                val_correct += predicted.eq(labels).sum().item()
        
        train_acc = 100. * train_correct / train_total
        val_acc = 100. * val_correct / val_total
        
        print(f"\n{'='*70}")
        print(f"📊 Epoch [{epoch+1}/{EPOCHS}] Results:")
        print(f"   Training   → Loss: {train_loss/len(train_loader):.4f} | Accuracy: {train_acc:.2f}%")
        print(f"   Validation → Loss: {val_loss/len(val_loader):.4f} | Accuracy: {val_acc:.2f}%")
        
        # Save best model
        if val_acc > best_val_acc:
            best_val_acc = val_acc
            os.makedirs('models', exist_ok=True)
            torch.save({
                'epoch': epoch,
                'model_state_dict': model.state_dict(),
                'optimizer_state_dict': optimizer.state_dict(),
                'val_acc': val_acc,
                'class_names': train_dataset.classes,
                'num_classes': num_classes
            }, MODEL_SAVE_PATH)
            print(f"   ✅ New best model saved! Validation Accuracy: {best_val_acc:.2f}%")
        
        scheduler.step(val_loss)
        print(f"{'='*70}")
    
    print(f"\n🎉 Training Complete!")
    print(f"   Best Validation Accuracy: {best_val_acc:.2f}%")
    print(f"   Model saved at: {MODEL_SAVE_PATH}")
    print("=" * 70)

if __name__ == '__main__':
    train_model()