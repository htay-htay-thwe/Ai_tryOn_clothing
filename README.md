# Video-based Body Measurement Starter

This project provides a clean, reusable starter for video-based body measurement: a React frontend that captures webcam video, runs lightweight MediaPipe processing in-browser, selects and uploads clean frames to a backend; and a Flask backend that accepts frames for heavy processing (DensePose / SMPL pipelines).

This scaffold is intended as a production-friendly starting point — modular components, clear interfaces, and README instructions to run locally on Windows (PowerShell).

Folders:
- `client/` — React + Vite app for video capture, local MediaPipe inference, frame selection and upload.
- `server/` — Flask app providing an upload endpoint for selected frames.

Next steps:
- Integrate DensePose / SMPL backend inference into `server/`.
- Add automated tests and CI.

See `client/README.md` and `server/README.md` for setup and usage.
