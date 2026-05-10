import cv2
import numpy as np
from typing import Tuple
import logging

logger = logging.getLogger(__name__)

# Configuration
IMAGE_SIZE = 128
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'dcm'}


def validate_image(file) -> Tuple[bool, str]:
    """
    Validate uploaded image file
    
    Args:
        file: FileStorage object from Flask request
        
    Returns:
        Tuple of (is_valid, error_message)
        If valid, error_message will be empty string
    """
    try:
        # Check if file exists
        if not file:
            return False, "No file provided"
        
        # Check if file has a filename
        if file.filename == '':
            return False, "No file selected"
        
        # Check file extension
        if '.' not in file.filename:
            return False, "File has no extension"
        
        extension = file.filename.rsplit('.', 1)[1].lower()
        if extension not in ALLOWED_EXTENSIONS:
            return False, f"Invalid file type. Allowed types: {', '.join(ALLOWED_EXTENSIONS).upper()}"
        
        # Check file size (seek to end to get size)
        file.seek(0, 2)  # Seek to end
        file_size = file.tell()
        file.seek(0)  # Reset to beginning
        
        if file_size > MAX_FILE_SIZE:
            size_mb = file_size / (1024 * 1024)
            max_mb = MAX_FILE_SIZE / (1024 * 1024)
            return False, f"File too large ({size_mb:.1f}MB). Maximum size: {max_mb:.0f}MB"
        
        if file_size == 0:
            return False, "File is empty"
        
        return True, ""
        
    except Exception as e:
        logger.error(f"Error validating image: {str(e)}")
        return False, f"Error validating file: {str(e)}"


def preprocess_image(image_bytes: bytes) -> np.ndarray:
    """
    Preprocess uploaded image for model input
    
    Args:
        image_bytes: Raw image file bytes
        
    Returns:
        Preprocessed numpy array ready for model (shape: 1, 128, 128, 3)
        
    Raises:
        ValueError: If image cannot be decoded or processed
    """
    try:
        # Convert bytes to numpy array
        nparr = np.frombuffer(image_bytes, np.uint8)
        
        # Decode image
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            raise ValueError("Failed to decode image. File may be corrupted or invalid format.")
        
        # Resize to model input size (128x128)
        image_resized = cv2.resize(image, (IMAGE_SIZE, IMAGE_SIZE))
        
        # Normalize pixel values to 0-1 range
        image_normalized = image_resized.astype(np.float32) / 255.0
        
        # Add batch dimension (model expects batch input)
        image_batch = np.expand_dims(image_normalized, axis=0)
        
        logger.info(f"Image preprocessed successfully. Shape: {image_batch.shape}")
        
        return image_batch
        
    except Exception as e:
        logger.error(f"Error preprocessing image: {str(e)}")
        raise ValueError(f"Error processing image: {str(e)}")


def format_file_size(size_bytes: int) -> str:
    """
    Format file size in human-readable format
    
    Args:
        size_bytes: File size in bytes
        
    Returns:
        Formatted string (e.g., "2.5 MB")
    """
    for unit in ['B', 'KB', 'MB', 'GB']:
        if size_bytes < 1024.0:
            return f"{size_bytes:.1f} {unit}"
        size_bytes /= 1024.0
    return f"{size_bytes:.1f} TB"
