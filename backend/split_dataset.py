import os
import shutil
from sklearn.model_selection import train_test_split

# Source: tumhara current PlantVillage folder
SOURCE_DIR = '../ml/PlantVillage'

# Destination: naya split dataset
DEST_DIR = '../ml/PlantVillage_split'

TRAIN_RATIO = 0.8

os.makedirs(os.path.join(DEST_DIR, 'train'), exist_ok=True)
os.makedirs(os.path.join(DEST_DIR, 'val'), exist_ok=True)

for class_name in os.listdir(SOURCE_DIR):
    class_path = os.path.join(SOURCE_DIR, class_name)
    if not os.path.isdir(class_path):
        continue
    
    images = [f for f in os.listdir(class_path) if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
    
    if len(images) == 0:
        print(f'⚠️ Skipping {class_name} - no images found')
        continue
    
    train_imgs, val_imgs = train_test_split(images, train_size=TRAIN_RATIO, random_state=42)
    
    # Create class folders
    os.makedirs(os.path.join(DEST_DIR, 'train', class_name), exist_ok=True)
    os.makedirs(os.path.join(DEST_DIR, 'val', class_name), exist_ok=True)
    
    # Copy files
    for img in train_imgs:
        shutil.copy(
            os.path.join(class_path, img),
            os.path.join(DEST_DIR, 'train', class_name, img)
        )
    
    for img in val_imgs:
        shutil.copy(
            os.path.join(class_path, img),
            os.path.join(DEST_DIR, 'val', class_name, img)
        )
    
    print(f'✅ {class_name}: {len(train_imgs)} train, {len(val_imgs)} val')

print('\n🎉 Dataset split complete!')