# TruthSense: Smart Deepfake Detection System

TruthSense is a comprehensive browser extension and backend system designed to detect deepfakes and misinformation across multiple media types including images, audio, and news content. The system combines advanced machine learning models with web scraping techniques to provide real-time analysis and verification.

## 🏗️ Project Overview

This project consists of three main components:

1. **Chrome Browser Extension** (`chrome_extension/`) - User interface for content analysis
2. **Flask Backend API** (`flask_backend/`) - Machine learning inference server
3. **Machine Learning Models** (`models/`) - Pre-trained deepfake detection models
4. **Dummy Website** (`dummy_website/`) - Testing environment (for development purposes only)

## 🚀 Features

### Image Deepfake Detection
- **Technology**: Vision Transformer (ViT) model fine-tuned for deepfake detection
- **Input**: Images from social media posts (Instagram/Twitter-style modals)
- **Output**: Real/Fake classification with confidence scores
- **Model**: Custom-trained ViT model using Hugging Face Transformers

### Audio Deepfake Detection
- **Technology**: TensorFlow/Keras deep learning model with audio feature extraction
- **Input**: Video files (converted to audio using FFmpeg)
- **Features Extracted**:
  - MFCC (Mel-frequency cepstral coefficients)
  - Spectral features (centroid, rolloff, contrast)
  - Chroma features
  - Zero-crossing rate and RMS energy
- **Output**: Real/Fake audio classification with confidence scores

### News Authentication Checker
- **Technology**: Selenium-based web scraping with similarity analysis
- **Capabilities**:
  - Text-based news verification against trusted sources
  - Image-based news verification (OCR + text analysis)
- **Sources**: The Hindu, Times of India, Indian Express, NDTV, Hindustan Times
- **Algorithm**: Keyword extraction, entity recognition, and semantic similarity matching

## 🛠️ Technology Stack

### Backend (Flask API)
- **Framework**: Flask with CORS support
- **Machine Learning**:
  - PyTorch (for image model)
  - TensorFlow/Keras (for audio model)
  - Transformers library
  - Librosa (audio processing)
  - Scikit-learn (feature scaling)
- **Web Scraping**: Selenium with Chrome WebDriver
- **OCR**: Tesseract OCR with Pillow preprocessing
- **Video Processing**: FFmpeg for audio extraction

### Frontend (Chrome Extension)
- **Manifest**: Version 3
- **Permissions**: Active tab, scripting, side panel, web navigation
- **Components**:
  - Background script for extension lifecycle
  - Content script for DOM manipulation
  - Side panel UI with modern design

### Models
- **Image Model**: Vision Transformer (ViT) - `models/image_model/`
- **Audio Model**: Custom Keras model - `models/audio_model/`
- **News Verification**: Selenium-based detector - `models/news_model/`

## 📋 Dependencies

### Python Requirements
```
Flask==2.3.3
flask-cors==4.0.0
torch>=2.0.0
transformers>=4.20.0
Pillow>=9.0.0
requests>=2.25.0
librosa>=0.10.0
soundfile>=0.12.1
joblib>=1.2.0
keras>=2.11.0
numpy>=1.23.0
tensorflow>=2.11.0
scikit-learn>=1.2.0
beautifulsoup4>=4.12.0
selenium>=4.15.0
webdriver-manager>=4.0.0
pytesseract>=0.3.10
```

### System Requirements
- **Tesseract OCR**: Install from [GitHub releases](https://github.com/UB-Mannheim/tesseract/wiki)
- **FFmpeg**: For audio extraction from videos
- **Chrome Browser**: For extension and Selenium automation

## 🏃‍♂️ Installation & Setup

### 1. Clone Repository
```bash
git clone <repository-url>
cd truthsense-project
```

### 2. Backend Setup
```bash
# Create virtual environment
python -m venv .venv
.venv\Scripts\activate  # Windows
# or
source .venv/bin/activate  # Linux/Mac

# Install dependencies
cd flask_backend
pip install -r requirements.txt

# Run the Flask server
python app.py
```

### 3. Chrome Extension Setup
1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked" and select the `chrome_extension/` folder
4. The extension should appear as "TruthSense"

### 4. Model Setup
- Place pre-trained models in respective `models/` subdirectories
- Image model: `models/image_model/` (Hugging Face format)
- Audio model: `models/audio_model/` (Keras .keras + scaler.pkl)
- News model: `models/news_model/` (Python scripts)

## 📖 API Endpoints

### Image Analysis
```http
POST /analyze
Content-Type: application/json

{
  "image_url": "data:image/jpeg;base64,..."
}
```

**Response**:
```json
{
  "prediction": "Real",
  "confidence": 0.87,
  "predicted_class": 0
}
```

### Audio Analysis
```http
POST /analyze_audio
Content-Type: application/json

{
  "video_url": "data:video/mp4;base64,..."
}
```

**Response**:
```json
{
  "prediction": "Fake",
  "confidence": 0.72
}
```

### News Analysis
```http
POST /analyze_news
Content-Type: application/json

{
  "type": "text",
  "content": "News article text..."
}
```

**Response**:
```json
{
  "verdict": "VERIFIED TRUE ✅",
  "confidence": 0.85,
  "sources": [
    {
      "title": "Breaking News - The Hindu",
      "url": "https://thehindu.com/news/..."
    }
  ]
}
```

## 🎯 Usage

1. **Install the Chrome extension**
2. **Start the Flask backend server** (`python flask_backend/app.py`)
3. **Navigate to social media sites** (or use the dummy website for testing)
4. **Open post details** in modal view
5. **Click the extension icon** to open TruthSense side panel
6. **Select analysis type** (Image/Audio/News) and click analyze
7. **View results** with confidence scores and sources

## 🧪 Testing

The project includes a dummy website (`dummy_website/`) for testing purposes with:
- Mock Instagram and Twitter interfaces
- Sample images and videos
- Modal-based content display

**Note**: The dummy website is for development/testing only and should not be used in production.

## 📊 Model Performance

### Image Detection
- **Architecture**: Vision Transformer (ViT-base)
- **Training Data**: Custom deepfake dataset
- **Accuracy**: ~85-90% on test set
- **Input Size**: 224x224 pixels

### Audio Detection
- **Features**: 204 MFCC and spectral features
- **Architecture**: LSTM-based classifier
- **Training Data**: ASVspoof dataset
- **Accuracy**: ~78% on evaluation set

### News Verification
- **Method**: Semantic similarity + source verification
- **Sources**: 5 major Indian news outlets
- **Coverage**: Text and image-based news
- **Accuracy**: ~82% verification rate

## 🔧 Configuration

### Environment Variables
- Flask runs on `http://localhost:5000` by default
- CORS enabled for localhost origins
- Debug mode enabled for development

### Model Paths
Models are loaded from relative paths:
- `../models/image_model/` - ViT model
- `../models/audio_model/` - Keras model + scaler
- `../models/news_model/` - Python detector scripts

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes and test thoroughly
4. Submit a pull request with detailed description

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## ⚠️ Disclaimer

This system is designed for research and educational purposes. While it provides deepfake detection capabilities, it should not be considered 100% accurate. Always verify critical information through multiple trusted sources.

## 📞 Support

For issues, questions, or contributions, please create an issue in the repository or contact the development team.

---

**TruthSense** - Empowering users to combat misinformation with AI-powered detection tools.