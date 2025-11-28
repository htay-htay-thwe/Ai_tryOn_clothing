import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
from PIL import Image

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), 'frames')
os.makedirs(UPLOAD_DIR, exist_ok=True)

app = Flask(__name__)
CORS(app)
app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024  # 50MB

@app.route('/upload_frames', methods=['POST'])
def upload_frames():
    if 'frames' not in request.files:
        return jsonify({'error': 'no frames'}), 400

    files = request.files.getlist('frames')
    saved = []
    for f in files:
        filename = secure_filename(f.filename)
        path = os.path.join(UPLOAD_DIR, filename)
        f.save(path)
        # Optional: validate image
        try:
            img = Image.open(path)
            img.verify()
        except Exception as e:
            os.remove(path)
            return jsonify({'error': f'Invalid image {filename}: {str(e)}'}), 400
        saved.append(filename)

    # Placeholder: here you'd queue heavy tasks: DensePose, SMPL, measurement
    # For now just return saved filenames
    return jsonify({'saved': saved}), 200

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
