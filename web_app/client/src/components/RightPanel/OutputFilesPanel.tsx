import { useState, useEffect } from 'react'
import { listOutputFiles, downloadOutputFile, deleteOutputFile } from '../../services/api'
import type { OutputFileInfo } from '../../services/api'

interface Props {
  generatedFiles?: string[]
}

const TYPE_ICONS: Record<string, string> = {
  csv: '📄',
  xml: '📊',
  gcode: '⚙',
  plf: '📦',
  vcsettings: '⚙',
  svg: '◇',
}

const OutputFilesPanel = ({ generatedFiles }: Props) => {
  const [files, setFiles] = useState<OutputFileInfo[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadFiles = async () => {
    setLoading(true)
    try {
      const result = await listOutputFiles()
      setFiles(result)
      setError('')
    } catch {
      setError('Failed to load output files')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFiles()
  }, [generatedFiles])

  const handleDownload = async (filename: string) => {
    try {
      const blob = await downloadOutputFile(filename)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename.split('/').pop() || filename
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      setError(`Failed to download ${filename}`)
    }
  }

  const handleDelete = async (filename: string) => {
    try {
      const result = await deleteOutputFile(filename)
      if (!result.success) {
        setError((result as any).error || `Failed to delete ${filename}`)
        return
      }
      await loadFiles()
    } catch {
      setError(`Failed to delete ${filename}`)
    }
  }

  return (
    <div style={{ padding: '12px', height: '100%', overflow: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <strong>Generated Output Files</strong>
        <button
          onClick={loadFiles}
          disabled={loading}
          style={{
            padding: '4px 10px',
            fontSize: 12,
            background: '#f5f5f5',
            border: '1px solid #ccc',
            borderRadius: 4,
            cursor: 'pointer',
          }}
        >
          {loading ? '...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div style={{ color: '#d32f2f', fontSize: 12, marginBottom: 8 }}>{error}</div>
      )}

      {generatedFiles && generatedFiles.length > 0 && (
        <div style={{ background: '#2e7d32', color: '#fff', padding: '6px 10px', borderRadius: 4, marginBottom: 10, fontSize: 12 }}>
          Last run generated: {generatedFiles.join(', ')}
        </div>
      )}

      {files.length === 0 ? (
        <div style={{ color: '#999', fontSize: 13, padding: '20px 0', textAlign: 'center' }}>
          No output files yet. Run an experiment to generate files.
        </div>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #ddd', textAlign: 'left' }}>
              <th style={{ padding: '6px 4px' }}>File</th>
              <th style={{ padding: '6px 4px', width: 50 }}>Type</th>
              <th style={{ padding: '6px 4px', width: 100, textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {files.map((f) => (
              <tr key={f.name} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '5px 4px' }}>
                  <span style={{ marginRight: 6 }}>{TYPE_ICONS[f.type] || '📁'}</span>
                  {f.name}
                </td>
                <td style={{ padding: '5px 4px', color: '#666' }}>.{f.type}</td>
                <td style={{ padding: '5px 4px', textAlign: 'right' }}>
                  <button
                    onClick={() => handleDownload(f.name)}
                    title="Download"
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#4a90d9',
                      fontSize: 13,
                      marginRight: 8,
                    }}
                  >
                    ⬇ Download
                  </button>
                  <button
                    onClick={() => handleDelete(f.name)}
                    title="Delete"
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#999',
                      fontSize: 14,
                    }}
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default OutputFilesPanel
