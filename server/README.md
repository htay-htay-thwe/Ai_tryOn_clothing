# Server (Flask) — Video Measurement Backend

This minimal Flask app accepts uploaded frames from the client and saves them to `server/frames`.
It is a stub for integrating heavy back-end inference (DensePose, SMPL fitting, measurement extraction).

Setup (PowerShell):

```powershell
cd c:/Users/Lenovo/Downloads/cloth_startup/server
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

The server listens on port `5000` by default. Endpoint:
- `POST /upload_frames` — multipart form-data with `frames` files. Returns JSON with saved filenames.

Extend this server by adding:
- A task queue (Celery / RQ) to process frames asynchronously
- DensePose / SMPL inference pipeline (detect best frames, run SMPLify-X or PIXIE)
- Scale estimation and measurement extraction
