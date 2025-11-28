import React from 'react'
import VideoCapture from './components/VideoCapture'

export default function App() {
  return (
    <div className="app">
      <header>
        <h1>Video Body Measurement — Demo</h1>
        <p>WebRTC capture + MediaPipe pose & segmentation. Select frames, upload to backend.</p>
      </header>

      <main>
        <VideoCapture />
      </main>

      <footer>
        <small>Scaffold: client + server. Extend with DensePose / SMPL backend.</small>
      </footer>
    </div>
  )
}
