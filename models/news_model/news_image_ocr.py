"""
Image-based Fake News Detector
Extracts text from images using OCR and verifies using the news detector

Requirements:
pip install pillow pytesseract

For Tesseract OCR:
- Windows: Download from https://github.com/UB-Mannheim/tesseract/wiki
- Linux: sudo apt-get install tesseract-ocr
- Mac: brew install tesseract

Save as: image_detector.py
Run: python image_detector.py
"""

import os
import sys
from PIL import Image
import pytesseract

# Import the working detector
from .news import FastSeleniumNewsDetector as WorkingFakeNewsDetector

class ImageNewsDetector:
    
    def __init__(self):
        # Initialize the text-based detector
        self.text_detector = WorkingFakeNewsDetector()
        # Set Tesseract path for Windows if not set
        if os.name == 'nt':
            tess_path = r"C:\Program Files\tesseract.exe"
            if os.path.exists(tess_path):
                pytesseract.pytesseract.tesseract_cmd = tess_path
        print("\n" + "="*75)
        print("📸 IMAGE-BASED FAKE NEWS DETECTOR")
        print("="*75)
        print("OCR: Tesseract")
        print("Verification: Using your working news detector")
        print("Supported: PNG, JPG, JPEG, BMP, TIFF\n")
    
    def extract_text_from_image(self, image_path):
        """Extract text from image using OCR with preprocessing"""
        print(f"\n📸 Processing image: {image_path}")
        try:
            if not os.path.exists(image_path):
                print(f"❌ Error: File not found!")
                return None
            print("   Opening image...", end='')
            img = Image.open(image_path)
            img.load()  # Force-load image data
            print(" ✓")
            # Debug: Save loaded image for inspection
            debug_path = os.path.splitext(image_path)[0] + '_debug.png'
            try:
                img.save(debug_path)
                print(f"   Saved debug image to {debug_path}")
            except Exception as e:
                print(f"   Failed to save debug image: {e}")
            # Convert to grayscale only (no thresholding)
            print("   Converting to grayscale...", end='')
            gray = img.convert('L')
            print(" ✓")
            # OCR on grayscale
            print("   Extracting text with OCR...", end='')
            text = pytesseract.image_to_string(gray, lang='eng')
            print(" ✓")
            # Clean text
            text = ' '.join(text.split())
            text = text.strip()
            if len(text) < 10:
                print(f"\n❌ OCR failed to extract enough text. Try a clearer image or check Tesseract setup.")
                return None
            print(f"\n✅ Successfully extracted {len(text)} characters")
            print(f"   Words: {len(text.split())}")
            return text
            
        except pytesseract.TesseractNotFoundError:
            print("\n❌ ERROR: Tesseract not found!")
            print("\n📥 Please install Tesseract OCR:")
            print("   Windows: https://github.com/UB-Mannheim/tesseract/wiki")
            print("   Linux: sudo apt-get install tesseract-ocr")
            print("   Mac: brew install tesseract")
            return None
            
        except Exception as e:
            print(f"\n❌ Error processing image: {str(e)}")
            return None
    
    def verify_image(self, image_path):
        """Extract text from image and verify it automatically"""
        text = self.extract_text_from_image(image_path)
        if not text or len(text) < 15:
            print("\n❌ Could not extract enough text from image for verification!")
            return {'verdict': 'CANNOT ANALYZE ⚠️', 'confidence': 0.0, 'sources': [], 'extracted_text': text or ''}
        print("\n" + "="*75)
        print("📝 EXTRACTED TEXT:")
        print("="*75)
        print(f"\n{text}\n")
        # Directly verify using the text detector
        result = self.text_detector.verify(text)
        # Attach extracted text to result for debugging
        if isinstance(result, dict):
            result['extracted_text'] = text
        return result
    
    def run(self):
        """Main menu"""
        while True:
            print("\n" + "="*75)
            print("📰 FAKE NEWS DETECTOR - MAIN MENU")
            print("="*75)
            print("1. Verify Text Input")
            print("2. Verify Image Input (OCR)")
            print("3. Exit")
            print("="*75)
            
            choice = input("\nChoice: ").strip()
            
            if choice == '3':
                print("\n👋 Goodbye!")
                break
            
            elif choice == '1':
                # Text input mode
                print("\n📝 Enter news text (press Enter twice to finish):\n")
                lines = []
                empty = 0
                
                while empty < 1:
                    line = input()
                    if line.strip():
                        lines.append(line)
                        empty = 0
                    else:
                        empty += 1
                
                text = ' '.join(lines).strip()
                
                if len(text) < 15:
                    print("❌ Text too short!")
                    continue
                
                # Verify directly
                self.text_detector.verify(text)
            
            elif choice == '2':
                # Image input mode
                print("\n📸 Enter image path:")
                print("   Example: D:\\images\\news.jpg")
                print("   Or drag and drop the image file here")
                
                image_path = input("\nPath: ").strip()
                
                # Remove quotes if user dragged file
                image_path = image_path.strip('"').strip("'")
                
                if not image_path:
                    print("❌ No path provided!")
                    continue
                
                # Verify image
                self.verify_image(image_path)
            
            else:
                print("❌ Invalid choice!")


if __name__ == "__main__":
    print("\n╔" + "="*73 + "╗")
    print("║" + "📰 FAKE NEWS DETECTOR WITH IMAGE SUPPORT".center(73) + "║")
    print("║" + "Text Input + OCR Image Processing".center(73) + "║")
    print("╚" + "="*73 + "╝")
    
    try:
        detector = ImageNewsDetector()
        detector.run()
    except ImportError as e:
        print("\n❌ ERROR: Could not import required modules!")
        print(f"\n{str(e)}")
        print("\n📥 Please install required packages:")
        print("   pip install pillow pytesseract")
        print("\nAnd install Tesseract OCR:")
        print("   Windows: https://github.com/UB-Mannheim/tesseract/wiki")
        print("   Linux: sudo apt-get install tesseract-ocr")
        print("   Mac: brew install tesseract")