import React, { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { Pose } from '@mediapipe/pose'
import { Camera } from '@mediapipe/camera_utils'
import { SelfieSegmentation } from '@mediapipe/selfie_segmentation'

import FrameList from './FrameList'

export default function VideoCapture() {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const [capturedFrames, setCapturedFrames] = useState([])
  const [processing, setProcessing] = useState(false)
  const cameraRef = useRef(null)

  useEffect(() => {
    let pose = new Pose({locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`})
    pose.setOptions({
      modelComplexity: 1,
      smoothLandmarks: true,
      enableSegmentation: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5
    })

    let seg = new SelfieSegmentation({locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/${file}`})
    seg.setOptions({modelSelection: 1})

    function onResultsPose(results) {
      // Draw landmarks overlay to canvas
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      canvas.width = videoRef.current.videoWidth
      canvas.height = videoRef.current.videoHeight
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      if (results.segmentationMask) {
        ctx.save()
        ctx.drawImage(results.segmentationMask, 0, 0, canvas.width, canvas.height)
        ctx.globalCompositeOperation = 'source-in'
        ctx.fillStyle = 'rgba(0, 255, 0, 0.25)'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.restore()
      }

      if (results.poseLandmarks) {
        ctx.fillStyle = '#ff4d4d'
        for (const lm of results.poseLandmarks) {
          ctx.beginPath()
          ctx.arc(lm.x * canvas.width, lm.y * canvas.height, 4, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    pose.onResults(onResultsPose)

    // Start camera
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      const videoElem = videoRef.current
      cameraRef.current = new Camera(videoElem, {
        onFrame: async () => {
          await pose.send({image: videoElem})
        },
        width: 640,
        height: 480
      })
      cameraRef.current.start().catch(err => console.error('Camera start failed', err))
    }

    return () => {
      try { cameraRef.current?.stop() } catch(e) {}
      pose.close()
      seg.close()
    }
  }, [])

  const captureFrame = async () => {
    const video = videoRef.current
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.9))
    const url = URL.createObjectURL(blob)
    setCapturedFrames(prev => [...prev, { id: Date.now(), blob, url }])
  }

  const uploadSelected = async (selectedIds) => {
    if (selectedIds.length === 0) return alert('Select at least one frame')
    setProcessing(true)
    const form = new FormData()
    selectedIds.forEach((id, idx) => {
      const f = capturedFrames.find(x => x.id === id)
      if (f) form.append('frames', f.blob, `frame_${idx}.jpg`)
    })

    try {
      const res = await axios.post('http://localhost:5000/upload_frames', form, {
        headers: {'Content-Type': 'multipart/form-data'}
      })
      console.log('Upload response', res.data)
      alert('Frames uploaded — check server logs')
    } catch (err) {
      console.error(err)
      alert('Upload failed')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="video-capture">
      <div className="capture-area">
        <video ref={videoRef} className="preview" autoPlay playsInline muted />
        <canvas ref={canvasRef} className="overlay" />
      </div>

      <div className="controls">
        <button onClick={captureFrame}>Capture Frame</button>
        <button onClick={() => { setCapturedFrames([]) }}>Clear Captures</button>
      </div>

      <FrameList frames={capturedFrames} onUpload={uploadSelected} processing={processing} />
    </div>
  )
}
