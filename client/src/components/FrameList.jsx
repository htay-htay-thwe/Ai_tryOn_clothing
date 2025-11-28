import React, { useState } from 'react'

export default function FrameList({ frames, onUpload, processing }) {
  const [selected, setSelected] = useState(new Set())

  const toggle = (id) => {
    const s = new Set(selected)
    if (s.has(id)) s.delete(id)
    else s.add(id)
    setSelected(s)
  }

  const handleUpload = () => {
    onUpload(Array.from(selected))
  }

  return (
    <div className="frame-list">
      <h3>Captured Frames</h3>
      <div className="grid">
        {frames.map(f => (
          <div key={f.id} className={`thumb ${selected.has(f.id) ? 'selected' : ''}`} onClick={() => toggle(f.id)}>
            <img src={f.url} alt="frame" />
          </div>
        ))}
      </div>

      <div className="frame-actions">
        <button onClick={handleUpload} disabled={processing}>{processing ? 'Uploading...' : 'Upload Selected'}</button>
        <div className="hint">Click thumbnails to select. Uploads selected frames to backend for heavy processing.</div>
      </div>
    </div>
  )
}
