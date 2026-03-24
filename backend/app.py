from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import uuid
from model import detector

app = Flask(__name__)
CORS(app)

# Config
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg'}
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


# ✅ Home
@app.route('/')
def home():
    return jsonify({"message": "Medical Image Classifier API running"})


# ✅ Health
@app.route('/health')
def health():
    return jsonify({"status": "healthy"})


# ✅ Test
@app.route('/test')
def test():
    return jsonify({"message": "API working!"})


# 🔥 Predict (REAL MODEL)
@app.route('/predict', methods=['POST'])
def predict():
    try:
        if 'image' not in request.files:
            return jsonify({"error": "No file uploaded"}), 400

        file = request.files['image']

        if file.filename == '':
            return jsonify({"error": "No selected file"}), 400

        if not allowed_file(file.filename):
            return jsonify({"error": "Invalid file type"}), 400

        # Save image
        filename = f"{uuid.uuid4().hex}.jpg"
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)

        # 🔥 AI prediction
        result = detector.predict(filepath)

        return jsonify({
            "prediction": result["diagnosis"],
            "confidence": round(result["confidence"], 2),
            "probability": result["probability"],
            "gradcam": result["grad_cam_path"],
            "image": filename
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True, port=5030)