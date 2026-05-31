import { useState, useRef, useEffect } from 'react'
import './InstructionModal.css'

interface InstructionModalProps {
  prompt: string
  onRespond: (value: string) => void
  onAbort: () => void
}

const InstructionModal = ({ prompt, onRespond, onAbort }: InstructionModalProps) => {
  const [inputValue, setInputValue] = useState('')
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const modalRef = useRef<HTMLDivElement>(null)

  // Initialize centered position on mount
  useEffect(() => {
    if (!modalRef.current || position !== null) return
    const modalWidth = modalRef.current.offsetWidth
    const modalHeight = modalRef.current.offsetHeight
    setPosition({
      x: (window.innerWidth - modalWidth) / 2,
      y: (window.innerHeight - modalHeight) / 2
    })
  }, [position])

  const needsInput = prompt.includes('?') && !prompt.toLowerCase().includes('press enter')

  // Clean up the prompt text
  const pressEnterPattern = /[.!?]?\s*(press\s+)?enter\s+when\s+(done|finished)\.?$/i
  let mainMessage = prompt.replace(pressEnterPattern, '').trim()
  // Replace underscores with spaces for better readability
  mainMessage = mainMessage.replace(/_/g, ' ')
  // Capitalize first letter
  if (mainMessage.length > 0) {
    mainMessage = mainMessage.charAt(0).toUpperCase() + mainMessage.slice(1)
  }
  const showPressEnter = !needsInput && pressEnterPattern.test(prompt)

  const handleSubmit = () => {
    console.log('[DEBUG] InstructionModal - Submit clicked', { inputValue })
    onRespond(inputValue)
    setInputValue('')
  }

  const handleContinue = () => {
    console.log('[DEBUG] InstructionModal - Done clicked')
    onRespond('')
    setInputValue('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      needsInput ? handleSubmit() : handleContinue()
    }
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    // Only start drag if clicking on the header
    if ((e.target as HTMLElement).closest('.instruction-header') && position) {
      setIsDragging(true)
      // Store the initial mouse position and current modal position
      setDragOffset({
        x: e.clientX - position.x,
        y: e.clientY - position.y
      })
    }
  }

  useEffect(() => {
    if (!isDragging) return

    const handleMouseMove = (e: MouseEvent) => {
      if (!modalRef.current) return
      
      // Get modal dimensions (not affected by transform)
      const modalWidth = modalRef.current.offsetWidth
      const modalHeight = modalRef.current.offsetHeight
      
      // Calculate desired position
      let newX = e.clientX - dragOffset.x
      let newY = e.clientY - dragOffset.y
      
      // Get viewport dimensions
      const viewportWidth = window.innerWidth
      const viewportHeight = window.innerHeight
      
      // Constrain to viewport bounds
      // Left boundary
      newX = Math.max(0, newX)
      // Right boundary (ensure right edge stays in view)
      newX = Math.min(viewportWidth - modalWidth, newX)
      // Top boundary
      newY = Math.max(0, newY)
      // Bottom boundary (ensure bottom edge stays in view)
      newY = Math.min(viewportHeight - modalHeight, newY)
      
      setPosition({
        x: newX,
        y: newY
      })
    }

    const handleMouseUp = () => {
      setIsDragging(false)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging, dragOffset])

  return (
    <div className="instruction-overlay">
      <div 
        ref={modalRef}
        className="instruction-modal" 
        onKeyDown={handleKeyDown} 
        onMouseDown={handleMouseDown}
        style={{
          position: 'absolute',
          left: position ? `${position.x}px` : '50%',
          top: position ? `${position.y}px` : '50%',
          transform: position ? 'none' : 'translate(-50%, -50%)',
          cursor: isDragging ? 'grabbing' : 'default'
        }}
        tabIndex={-1}
      >
        <div className="instruction-header" style={{ cursor: 'grab' }}>Action Required</div>
        <div className="instruction-body">
          <p className="instruction-prompt">{mainMessage}</p>
          {needsInput && (
            <input
              type="text"
              className="instruction-input"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter your response..."
              autoFocus
            />
          )}
          {showPressEnter && (
            <p className="press-enter-hint">Press Enter when done</p>
          )}
        </div>
        <div className="instruction-footer">
          <button className="btn btn-abort" onClick={onAbort}>
            Stop Experiment
          </button>
          {needsInput ? (
            <button className="btn btn-respond" onClick={handleSubmit}>
              Submit
            </button>
          ) : (
            <button className="btn btn-respond" onClick={handleContinue} autoFocus>
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default InstructionModal
