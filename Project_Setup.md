# Project Setup Guide - TruthSense

This guide explains how to set up the **TruthSense** project from scratch. Follow these instructions to get the backend, dummy website, and Chrome extension running on your local machine.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

1.  **Python 3.8 or higher**: [Download Python](https://www.python.org/downloads/)
    *   *Note*: During installation, check the box "Add Python to PATH".
2.  **Google Chrome Browser**: Required for the extension.
3.  **FFmpeg**: Required for audio processing.
    *   Download from [ffmpeg.org](https://ffmpeg.org/download.html).
    *   Extract the folder and add the `bin` directory to your System Environment Variables (PATH).
4.  **Tesseract OCR**: Required for image-based news analysis.
    *   Download the Windows installer from [UB-Mannheim/tesseract](https://github.com/UB-Mannheim/tesseract/wiki).
    *   Install it and add the installation directory (e.g., `C:\Program Files\Tesseract-OCR`) to your System Environment Variables (PATH).

---

## 🚀 Step-by-Step Installation

### 1. Backend Setup (Flask API)

The backend runs the AI models.

1.  **Open a Terminal**:
    Open Command Prompt (cmd) or PowerShell and navigate to the project folder.

2.  **Navigate to the backend folder**:
    ```bash
    cd flask_backend
    ```

3.  **Create a Virtual Environment** (Recommended):
    ```bash
    python -m venv venv
    ```

4.  **Activate the Virtual Environment**:
    *   **Windows**:
        ```bash
        .\venv\Scripts\activate
        ```
    *   **Mac/Linux**:
        ```bash
        source venv/bin/activate
        ```

5.  **Install Dependencies**:
    ```bash
    pip install -r requirements.txt
    ```
    *Note: This step may take 5-10 minutes as it downloads large machine learning libraries.*

6.  **Start the Server**:
    ```bash
    python app.py
    ```
    You should see a message saying `Running on http://0.0.0.0:5000`.
    **Keep this terminal window OPEN.**

### 2. Dummy Website Setup

This website simulates a social media platform for testing the extension.

1.  **Open a NEW Terminal window**.

2.  **Navigate to the website folder**:
    ```bash
    cd dummy_website
    ```

3.  **Start a Local Server**:
    You can use Python's built-in server command:
    ```bash
    python -m http.server 5500
    ```

4.  **Verify it works**:
    Open your browser and go to: `http://localhost:5500/index.html`
    You should see the "TruthSense Demo" page.

### 3. Chrome Extension Setup

Finally, install the browser extension.

1.  Open Google Chrome.
2.  In the address bar, type: `chrome://extensions` and press Enter.
3.  In the top-right corner, toggle the **Developer mode** switch to **ON**.
4.  Click the **Load unpacked** button (top-left).
5.  Navigate to your project folder and select the `chrome_extension` directory.
6.  The **TruthSense** extension should now appear in your list.

---

## 🎮 How to Run & Test

1.  **Ensure Backend is Running**: Check that your first terminal is still running `app.py`.
2.  **Go to the Dummy Website**: Open `http://localhost:5500/index.html` in Chrome.
3.  **Open the Extension**:
    *   Click the **Puzzle Piece** icon in Chrome's toolbar.
    *   Pin **TruthSense** for easy access.
    *   Click the TruthSense icon to open the side panel.
4.  **Test Detection**:
    *   **Images**: Click on any "View Post" button on the dummy website. The extension should automatically detect the image and show a "Real" or "Fake" overlay.
    *   **Audio/Video**: Open a video post. The extension can analyze the audio track for deepfakes.
    *   **News**: Use the "News Analysis" tab in the side panel to paste text or image URLs for verification.

---

## ❓ Troubleshooting

*   **"Model not loaded"**: If the backend says this, ensure the model files are present in the `models/` directory.
*   **"FFmpeg not found"**: Make sure you added FFmpeg to your system PATH and restarted your terminal.
*   **Extension not connecting**: Ensure the backend is running on port 5000 (`http://localhost:5000`).
