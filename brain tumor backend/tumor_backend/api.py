from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import logging
import numpy as np
import time
from preprocessing import validate_image, preprocess_image
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Set environment before importing TensorFlow
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'  # Reduce TF logging
os.environ['TF_ENABLE_ONEDNN_OPTS'] = '0'

# Import TensorFlow - use the same way as the working Streamlit app
import tensorflow as tf

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)

# Configure CORS - allow requests from frontend
CORS(app, resources={
    r"/*": {
        "origins": os.getenv('CORS_ORIGINS', 'http://localhost:3000').split(','),
        "methods": ["GET", "POST", "OPTIONS"],
        "allow_headers": ["Content-Type", "Accept"]
    }
})

# Configuration from environment variables
IMAGE_SIZE = 128
LABELS = ['glioma', 'meningioma', 'pituitary', 'no_tumor']
MODEL_PATH = os.getenv('MODEL_PATH', r"E:\final year project all files\fine_tuned_model.h5")
MAX_FILE_SIZE = int(os.getenv('MAX_FILE_SIZE', 10 * 1024 * 1024))  # 10MB default
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'dcm'}
PORT = int(os.getenv('PORT', 5000))

# Global model instance (will be loaded on startup)
model = None


def load_model():
    """
    Load TensorFlow model on application startup
    Uses the same approach as the working Streamlit app
    """
    global model
    
    try:
        logger.info(f"Loading TensorFlow model from: {MODEL_PATH}")
        
        # Check if model file exists
        if not os.path.exists(MODEL_PATH):
            logger.error(f"Model file not found at: {MODEL_PATH}")
            return False
        
        # Use the exact same loading method as the working Streamlit app
        model = tf.keras.models.load_model(MODEL_PATH)
        logger.info("✅ Model loaded successfully!")
        
        # Initialize model by running a dummy prediction
        dummy_input = tf.zeros((1, IMAGE_SIZE, IMAGE_SIZE, 3))
        _ = model(dummy_input, training=False)
        logger.info("✅ Model graph initialized successfully")
        
        # Recursively build nested submodels if any
        def recursive_build(m, input_tensor):
            """Recursively call nested models so all subgraphs are defined."""
            for layer in m.layers:
                if isinstance(layer, tf.keras.Model):
                    try:
                        _ = layer(input_tensor, training=False)
                        logger.info(f"✅ Submodel '{layer.name}' initialized")
                        recursive_build(layer, input_tensor)
                    except Exception as e:
                        logger.warning(f"⚠️ Could not initialize submodel '{layer.name}': {e}")
        
        recursive_build(model, dummy_input)
        
        return True
        
    except Exception as e:
        logger.error(f"❌ Error loading model: {str(e)}", exc_info=True)
        model = None
        return False


def initialize():
    """Initialize the application before handling first request"""
    logger.info("Initializing application...")
    success = load_model()
    if not success:
        logger.warning("⚠️ Application started but model failed to load")
    else:
        logger.info("✅ Application initialized successfully")


# Initialize model on startup
with app.app_context():
    initialize()


def error_response(code: str, message: str, status_code: int, details=None):
    """
    Generate standardized error response
    
    Args:
        code: Error code identifier
        message: Human-readable error message
        status_code: HTTP status code
        details: Optional additional error details
        
    Returns:
        JSON response tuple (response, status_code)
    """
    response = {
        'success': False,
        'error': {
            'code': code,
            'message': message
        }
    }
    if details:
        response['error']['details'] = details
    return jsonify(response), status_code


@app.route('/health', methods=['GET'])
def health_check():
    """
    Health check endpoint to verify server is running
    Returns model status and server information
    """
    try:
        model_status = 'loaded' if model is not None else 'not_loaded'
        return jsonify({
            'status': 'healthy',
            'model_status': model_status,
            'version': '1.0.0'
        }), 200
    except Exception as e:
        logger.error(f"Health check failed: {str(e)}")
        return jsonify({
            'status': 'unhealthy',
            'error': str(e)
        }), 500


@app.route('/predict', methods=['POST'])
def predict():
    """
    Handle MRI image prediction requests
    
    Expects:
        - multipart/form-data with 'image' file field
        
    Returns:
        JSON response with prediction results or error
    """
    start_time = time.time()
    
    try:
        # Check if model is loaded
        if model is None:
            logger.error("Prediction requested but model is not loaded")
            return error_response(
                'MODEL_NOT_LOADED',
                'Model is not available. Please try again later.',
                503
            )
        
        # Check if image file is in request
        if 'image' not in request.files:
            logger.warning("Prediction request missing image file")
            return error_response(
                'NO_FILE',
                'No image file provided in request',
                400,
                {'expected_field': 'image'}
            )
        
        file = request.files['image']
        
        # Validate the image file
        is_valid, error_message = validate_image(file)
        if not is_valid:
            logger.warning(f"Invalid image file: {error_message}")
            return error_response(
                'INVALID_FILE',
                error_message,
                400
            )
        
        # Read file bytes
        image_bytes = file.read()
        
        # Preprocess image
        try:
            preprocessed_image = preprocess_image(image_bytes)
        except ValueError as e:
            logger.error(f"Image preprocessing failed: {str(e)}")
            return error_response(
                'PREPROCESSING_ERROR',
                'Failed to process image. Please ensure it is a valid image file.',
                400,
                {'details': str(e)}
            )
        
        # Make prediction
        try:
            predictions = model.predict(preprocessed_image, verbose=0)
            predicted_class_index = np.argmax(predictions[0])
            predicted_class = LABELS[predicted_class_index]
            confidence = float(predictions[0][predicted_class_index])
            
            # Create probabilities dictionary
            probabilities = {
                label: float(predictions[0][i])
                for i, label in enumerate(LABELS)
            }
            
            # Calculate processing time
            processing_time_ms = int((time.time() - start_time) * 1000)
            
            logger.info(f"Prediction successful: {predicted_class} ({confidence:.2%}) in {processing_time_ms}ms")
            
            # Return successful response
            return jsonify({
                'success': True,
                'data': {
                    'predicted_class': predicted_class,
                    'confidence': confidence,
                    'probabilities': probabilities,
                    'processing_time_ms': processing_time_ms
                }
            }), 200
            
        except Exception as e:
            logger.error(f"Model prediction failed: {str(e)}", exc_info=True)
            return error_response(
                'PREDICTION_ERROR',
                'Failed to generate prediction. Please try again.',
                500
            )
    
    except Exception as e:
        logger.error(f"Unexpected error in predict endpoint: {str(e)}", exc_info=True)
        return error_response(
            'INTERNAL_ERROR',
            'An unexpected error occurred. Please try again.',
            500
        )


if __name__ == '__main__':
    logger.info(f"Starting Flask API server on port {PORT}")
    logger.info(f"Model path: {MODEL_PATH}")
    logger.info(f"CORS origins: {os.getenv('CORS_ORIGINS', 'http://localhost:3000')}")
    
    # Load model before starting server
    logger.info("Loading model before starting server...")
    initialize()
    
    # Run the Flask app
    app.run(
        host='0.0.0.0',
        port=PORT,
        debug=os.getenv('FLASK_ENV') != 'production'
    )
