import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
import pickle
import os

# Step 1: CSV file load karo
print("Loading dataset...")
df = pd.read_csv('Crop_recommendation.csv')

# Data ka basic info dekho
print("\nDataset Info:")
print(df.head())
print("\nShape:", df.shape)
print("\nColumns:", df.columns.tolist())
print("\nNull values:", df.isnull().sum())

# Step 2: Features aur Target ko separate karo
# Assuming last column is 'label' (crop name)
X = df.iloc[:, :-1]  # Saare columns except last one (features)
y = df.iloc[:, -1]   # Last column (target/label)

print(f"\nFeatures shape: {X.shape}")
print(f"Target shape: {y.shape}")
print(f"\nUnique crops: {y.nunique()}")
print(f"Crops list: {y.unique()}")

# Step 3: Data ko train aur test set mein split karo
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

print(f"\nTraining set size: {X_train.shape[0]}")
print(f"Test set size: {X_test.shape[0]}")

# Step 4: Feature Scaling (optional but recommended)
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

# Step 5: Model banao aur train karo
print("\nTraining the model...")
model = RandomForestClassifier(
    n_estimators=100,
    random_state=42,
    n_jobs=-1,
    verbose=1
)

model.fit(X_train_scaled, y_train)
print("Model training completed!")

# Step 6: Model ko evaluate karo
print("\nEvaluating model...")
y_pred = model.predict(X_test_scaled)
accuracy = accuracy_score(y_test, y_pred)

print(f"\nModel Accuracy: {accuracy * 100:.2f}%")
print("\nClassification Report:")
print(classification_report(y_test, y_pred))

# Step 7: Model ko save karo
print("\nSaving model and scaler...")

# Model folder create karo agar nahi hai
model_dir = 'ml/model'
os.makedirs(model_dir, exist_ok=True)

# Model save karo
model_path = os.path.join(model_dir, 'crop_recommendation_model.pkl')
with open(model_path, 'wb') as f:
    pickle.dump(model, f)

# Scaler save karo
scaler_path = os.path.join(model_dir, 'scaler.pkl')
with open(scaler_path, 'wb') as f:
    pickle.dump(scaler, f)

print(f"\nModel saved at: {model_path}")
print(f"Scaler saved at: {scaler_path}")

# Feature importance dekho (optional)
print("\nTop 10 Important Features:")
feature_importance = pd.DataFrame({
    'feature': X.columns,
    'importance': model.feature_importances_
}).sort_values('importance', ascending=False)
print(feature_importance.head(10))

print("\n✅ Training completed successfully!")