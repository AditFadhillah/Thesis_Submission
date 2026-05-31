import { useState, useEffect, useRef } from 'react'
import './SavedExperiments.css'

interface SavedExperiment {
  id: string
  name: string
  xml: string
  timestamp: number
}

interface SavedExperimentsProps {
  onLoad: (xml: string) => void
  onSave: () => string | null  // Returns current workspace XML
}

const STORAGE_KEY = 'fedt_saved_experiments'

const SavedExperiments = ({ onLoad, onSave }: SavedExperimentsProps) => {
  const [experiments, setExperiments] = useState<SavedExperiment[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [saveName, setSaveName] = useState('')
  const [saveError, setSaveError] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)

  const loadExperiments = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        setExperiments(parsed)
      }
    } catch {
      console.error('Failed to load saved experiments')
    }
  }

  useEffect(() => {
    if (isOpen) loadExperiments()
  }, [isOpen])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setShowSaveDialog(false)
        setSaveError('')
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

  const handleSave = () => {
    const xml = onSave()
    if (!xml) {
      setSaveError('Cannot save empty workspace')
      return
    }

    if (!saveName.trim()) {
      setSaveError('Please enter a name')
      return
    }

    const newExperiment: SavedExperiment = {
      id: Date.now().toString(),
      name: saveName.trim(),
      xml,
      timestamp: Date.now()
    }

    const updated = [...experiments, newExperiment]
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    setExperiments(updated)
    setSaveName('')
    setShowSaveDialog(false)
    setSaveError('')
  }

  const handleDelete = (id: string) => {
    if (!confirm('Delete this experiment?')) return

    const updated = experiments.filter(e => e.id !== id)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    setExperiments(updated)
  }

  const handleLoad = (xml: string) => {
    onLoad(xml)
    setIsOpen(false)
  }

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="saved-experiments" ref={containerRef}>
      <button
        className="saved-experiments-btn"
        onClick={() => setIsOpen(!isOpen)}
        title="Manage saved experiments"
      >
        Saved Experiments
      </button>

      {isOpen && (
        <div className="saved-experiments-panel">
          <div className="saved-experiments-header">
            <h3>My Experiments</h3>
            <button
              className="btn-save-current"
              onClick={() => setShowSaveDialog(true)}
            >
              + Save Current
            </button>
          </div>

          {showSaveDialog && (
            <div className="save-dialog">
              <input
                type="text"
                className="save-name-input"
                placeholder="Enter experiment name..."
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSave()}
                autoFocus
              />
              <div className="save-dialog-actions">
                <button className="btn-save" onClick={handleSave}>Save</button>
                <button className="btn-cancel" onClick={() => {
                  setShowSaveDialog(false)
                  setSaveName('')
                  setSaveError('')
                }}>Cancel</button>
              </div>
              {saveError && <div className="save-error">{saveError}</div>}
            </div>
          )}

          <div className="experiments-list">
            {experiments.length === 0 ? (
              <div className="experiments-empty">No saved experiments</div>
            ) : (
              experiments.map((exp) => (
                <div key={exp.id} className="experiment-item">
                  <div className="experiment-info">
                    <div className="experiment-name">{exp.name}</div>
                    <div className="experiment-date">{formatDate(exp.timestamp)}</div>
                  </div>
                  <div className="experiment-actions">
                    <button
                      className="btn-load"
                      onClick={() => handleLoad(exp.xml)}
                      title="Load experiment"
                    >
                      Load
                    </button>
                    <button
                      className="btn-delete"
                      onClick={() => handleDelete(exp.id)}
                      title="Delete experiment"
                    >
                      ×
                    </button>
                  </div>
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

export default SavedExperiments
