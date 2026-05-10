# Brain Tumor MRI Analysis Backend

Flask API backend for brain tumor classification using a trained TensorFlow model.

## Features

- REST API for MRI image prediction
- Support for JPEG, PNG, and DICOM image formats
- CORS enabled for frontend integration
- Comprehensive error handling and logging
- Health check endpoint

## Requirements

- Python 3.8+
- TensorFlow 2.15.0
- Flask 3.0.0
- OpenCV
- See `requirements.txt` for full list

## Installation

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Configure environment variables:
```bash
cp .env.example .env
```

Edit `.env` and set the following variables:

- `MODEL_PATH`: Path to your trained model file (fine_tuned_model.h5)
- `PORT`: Port to run the server on (default: 5000)
- `FLASK_ENV`: Environment (development/production)
- `CORS_ORIGINS`: Comma-separated list of allowed origins
- `MAX_FILE_SIZE`: Maximum upload file size in bytes (default: 10MB)

## Running the Server

### Development
```bash
cd tumor_backend
python api.py
```

### Production
For production, use a WSGI server like Gunicorn:
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 tumor_backend.api:app
```

## API Endpoints

### Health Check
```
GET /health
```

Returns server and model status.

**Response:**
```json
{
  "status": "healthy",
  "model_status": "loaded",
  "version": "1.0.0"
}
```

### Predict
```
POST /predict
```

Analyzes an MRI image and returns tumor classification.

**Request:**
- Content-Type: `multipart/form-data`
- Body: `image` field with image file

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "predicted_class": "glioma",
    "confidence": 0.8734,
    "probabilities": {
      "glioma": 0.8734,
      "meningioma": 0.0821,
      "pituitary": 0.0312,
      "no_tumor": 0.0133
    },
    "processing_time_ms": 245
  }
}
```

**Response (Error):**
```json
{
  "success": false,
  "error": {
    "code": "INVALID_FILE",
    "message": "Invalid file type. Allowed types: PNG, JPG, JPEG, DCM"
  }
}
```

## Error Codes

- `NO_FILE`: No image file provided
- `INVALID_FILE`: Invalid file type or corrupted file
- `MODEL_NOT_LOADED`: Model failed to load
- `PREPROCESSING_ERROR`: Error processing image
- `PREDICTION_ERROR`: Error during model prediction
- `INTERNAL_ERROR`: Unexpected server error

## Supported Image Formats

- JPEG (.jpg, .jpeg)
- PNG (.png)
- DICOM (.dcm)

Maximum file size: 10MB (configurable)

## Model Information

The backend uses a trained TensorFlow model that classifies brain MRI scans into four categories:

1. **Glioma**: A type of tumor that occurs in the brain and spinal cord
2. **Meningioma**: A tumor that arises from the meninges
3. **Pituitary**: A tumor that forms in the pituitary gland
4. **No Tumor**: No tumor detected

Input size: 128x128 pixels (RGB)

### Dataset Statistics

- **Glioma**: 1,621 images
- **Meningioma**: 1,645 images
- **Pituitary**: 1,757 images
- **No Tumor**: 2,000 images
- **Total**: 7,023 images

## Troubleshooting

### Model Not Loading

If the model fails to load:
1. Check that `MODEL_PATH` in `.env` points to the correct file
2. Ensure the model file exists and is readable
3. Check Python and TensorFlow versions match model requirements

### CORS Errors

If you get CORS errors from the frontend:
1. Ensure `CORS_ORIGINS` in `.env` includes your frontend URL
2. For development, use `http://localhost:3000`
3. For production, use your actual domain

### Memory Issues

If you encounter memory issues:
1. Reduce the number of Gunicorn workers
2. Ensure images are being cleaned up after processing
3. Monitor server memory usage

## Security Considerations

- Images are not stored permanently on disk
- File size limits are enforced
- File type validation is performed
- Error messages don't expose sensitive system information
- Use HTTPS in production
- Configure CORS origins restrictively in production

## Logging

Logs are written to stdout with the following format:
```
%(asctime)s - %(name)s - %(levelname)s - %(message)s
```

Log levels:
- INFO: Normal operations
- WARNING: Non-critical issues
- ERROR: Errors that need attention

## License

[Your License Here]
