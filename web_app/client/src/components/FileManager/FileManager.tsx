import { useState, useEffect, useRef } from 'react'
import { listGeometryFiles, uploadGeometryFile, deleteGeometryFile } from '../../services/api'
import type { GeometryFileInfo } from '../../services/api'
import './FileManager.css'

const FileManager = () => {
  const [files, setFiles] = useState<GeometryFileInfo[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const loadFiles = async () => {
    try {
      const result = await listGeometryFiles()
      setFiles(result)
      setError('')
    } catch {
      setError('Failed to load files')
    }
  }

  useEffect(() => {
    if (isOpen) loadFiles()
  }, [isOpen])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      // Delay adding listener to prevent same click from closing
      const timer = setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside)
      }, 0)
      return () => {
        clearTimeout(timer)
        document.removeEventListener('mousedown', handleClickOutside)
      }
    }
  }, [isOpen])

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setError('')
    try {
      const result = await uploadGeometryFile(file)
      if (result.success) {
        await loadFiles()
      } else {
        setError(result.error || 'Upload failed')
      }
    } catch {
      setError('Upload failed')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleDelete = async (filename: string) => {
    try {
      await deleteGeometryFile(filename)
      await loadFiles()
    } catch {
      setError('Delete failed')
    }
  }

  return (
    <div className="file-manager" ref={containerRef}>
      <button
        className="file-manager-toggle"
        onClick={() => setIsOpen(!isOpen)}
        title="Manage geometry files"
      >
        Geometry Files
      </button>

      {isOpen && (
        <div className="file-manager-panel">
          <div className="file-manager-header">
            <h3>Geometry Files</h3>
            <label className="upload-btn">
              {uploading ? 'Uploading...' : '+ Upload SVG/STL'}
              <input
                ref={fileInputRef}
                type="file"
                accept=".svg,.stl"
                onChange={handleUpload}
                disabled={uploading}
                hidden
              />
            </label>
          </div>

          {error && <div className="file-manager-error">{error}</div>}

          <div className="file-list">
            {files.length === 0 ? (
              <div className="file-list-empty">No geometry files uploaded</div>
            ) : (
              files.map((f) => (
                <div key={f.name} className="file-item">
                  <span className="file-name" title={f.name}>{f.name}</span>
                  <button
                    className="btn-delete"
                    onClick={() => handleDelete(f.name)}
                    title="Delete"
                  >×</button>
                </div>
              ))
            )}
          </div>

          <button
            className="btn-close-panel"
            onClick={() => setIsOpen(false)}
          >
            Close
          </button>
        </div>
      )}
    </div>
  )
}

export default FileManager
