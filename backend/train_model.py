import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
import joblib
import matplotlib.pyplot as plt
import os

def generate_synthetic_data(num_samples_per_crop=100):
    crop_profiles = {
        'Rice': {'N': (80, 10), 'P': (40, 10), 'K': (40, 10), 'temperature': (24, 3), 'humidity': (82, 5), 'ph': (6.4, 0.5), 'rainfall': (236, 30)},
        'Wheat': {'N': (40, 10), 'P': (40, 10), 'K': (40, 10), 'temperature': (20, 3), 'humidity': (50, 5), 'ph': (6.5, 0.5), 'rainfall': (60, 20)},
        'Cotton': {'N': (120, 15), 'P': (40, 10), 'K': (20, 5), 'temperature': (24, 3), 'humidity': (80, 5), 'ph': (6.8, 0.5), 'rainfall': (80, 20)},
        'Sugarcane': {'N': (100, 15), 'P': (40, 10), 'K': (40, 10), 'temperature': (26, 3), 'humidity': (80, 5), 'ph': (6.5, 0.5), 'rainfall': (150, 30)},
        'Apple': {'N': (20, 5), 'P': (130, 20), 'K': (200, 30), 'temperature': (22, 3), 'humidity': (92, 5), 'ph': (5.9, 0.5), 'rainfall': (110, 20)},
        'Orange': {'N': (20, 5), 'P': (10, 5), 'K': (10, 5), 'temperature': (22, 3), 'humidity': (92, 5), 'ph': (7.0, 0.5), 'rainfall': (110, 20)},
        'Coffee': {'N': (100, 15), 'P': (20, 5), 'K': (30, 5), 'temperature': (25, 3), 'humidity': (50, 5), 'ph': (6.7, 0.5), 'rainfall': (150, 30)},
        'Maize': {'N': (80, 15), 'P': (50, 10), 'K': (20, 5), 'temperature': (22, 3), 'humidity': (65, 5), 'ph': (6.2, 0.5), 'rainfall': (80, 20)}
    }
    
    data = []
    for crop, profile in crop_profiles.items():
        for _ in range(num_samples_per_crop):
            row = {}
            for feature, (mean, std) in profile.items():
                val = np.random.normal(mean, std)
                row[feature] = max(0, val) # ensure no negative values
            row['label'] = crop
            data.append(row)
            
    df = pd.DataFrame(data)
    return df

def train_and_save_model():
    print("Generating synthetic dataset...")
    df = generate_synthetic_data(num_samples_per_crop=300)
    print(f"Dataset generated with {len(df)} samples.")
    
    X = df.drop('label', axis=1)
    y = df['label']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print("Training Random Forest Classifier...")
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)
    
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    print(f"Model Accuracy: {accuracy * 100:.2f}%")
    
    # Save model and classes
    model_data = {
        'model': model,
        'features': list(X.columns),
        'classes': list(model.classes_),
        'accuracy': accuracy
    }
    os.makedirs('models', exist_ok=True)
    joblib.dump(model_data, 'models/crop_model.pkl')
    print("Model saved to models/crop_model.pkl")
    
    # Generate Feature Importance Chart
    importances = model.feature_importances_
    indices = np.argsort(importances)
    plt.figure(figsize=(10, 6))
    plt.title('Feature Importances for Crop Prediction')
    plt.barh(range(len(indices)), importances[indices], color='b', align='center')
    plt.yticks(range(len(indices)), [X.columns[i] for i in indices])
    plt.xlabel('Relative Importance')
    plt.tight_layout()
    plt.savefig('models/feature_importance.png')
    print("Feature importance chart saved to models/feature_importance.png")

if __name__ == "__main__":
    train_and_save_model()
