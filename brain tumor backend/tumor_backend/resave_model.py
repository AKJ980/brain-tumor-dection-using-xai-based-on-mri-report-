"""
Script to re-save the model in a compatible format for Flask API
Run this in the same environment where your Streamlit app works
"""
import tensorflow as tf
import os

print("=" * 60)
print("Model Re-save Script")
print("=" * 60)
print(f"TensorFlow version: {tf.__version__}")
print()

# Model paths
OLD_MODEL_PATH = r"C:\Users\Dell\Downloads\fine_tuned_model.h5"
NEW_MODEL_PATH = r"C:\Users\Dell\Downloads\fine_tuned_model_v2.h5"

# Check if old model exists
if not os.path.exists(OLD_MODEL_PATH):
    print(f"❌ Error: Model file not found at {OLD_MODEL_PATH}")
    exit(1)

print(f"📂 Loading model from: {OLD_MODEL_PATH}")

try:
    # Load the model (same way as Streamlit app)
    model = tf.keras.models.load_model(OLD_MODEL_PATH)
    print("✅ Model loaded successfully!")
    
    # Test the model with a dummy input
    import numpy as np
    dummy_input = tf.zeros((1, 128, 128, 3))
    _ = model(dummy_input, training=False)
    print("✅ Model tested successfully!")
    
    # Save in compatible format
    print(f"\n💾 Saving model to: {NEW_MODEL_PATH}")
    model.save(NEW_MODEL_PATH, save_format='h5')
    print("✅ Model re-saved successfully!")
    
    # Verify the new model
    print("\n🔍 Verifying new model...")
    test_model = tf.keras.models.load_model(NEW_MODEL_PATH)
    _ = test_model(dummy_input, training=False)
    print("✅ New model verified successfully!")
    
    print("\n" + "=" * 60)
    print("SUCCESS! Next steps:")
    print("=" * 60)
    print("1. Update your .env file with:")
    print(f"   MODEL_PATH={NEW_MODEL_PATH}")
    print("\n2. Restart the Flask server:")
    print("   python api.py")
    print("=" * 60)
    
except Exception as e:
    print(f"\n❌ Error: {str(e)}")
    print("\nThis script must be run in the same Python environment")
    print("where your Streamlit app works successfully.")
    exit(1)
