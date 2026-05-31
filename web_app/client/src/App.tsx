import { useState, useRef, useCallback } from 'react'
import BlocklyWorkspace from './components/BlocklyWorkspace/BlocklyWorkspace'
import CodePanel from './components/RightPanel/CodePanel'
import OutputPanel from './components/RightPanel/OutputPanel'
import FlowchartPanel from './components/RightPanel/FlowchartPanel'
import DataPanel from './components/RightPanel/DataPanel'
import OutputFilesPanel from './components/RightPanel/OutputFilesPanel'
import FileManager from './components/FileManager/FileManager'
import SavedExperiments from './components/SavedExperiments/SavedExperiments'
import InstructionModal from './components/InstructionModal/InstructionModal'
import { EXAMPLES } from './examples/index'
import { compileAndExecute, startInteractiveExecution, respondToExecution, abortExecution, getExecutionStreamUrl } from './services/api'
import type { BlocklyWorkspaceHandle, MeasurementData, DesignData } from './types/fedt'
import './App.css'

type TabKey = 'code' | 'output' | 'flowchart' | 'data' | 'files'

function App() {
  const [generatedCode, setGeneratedCode] = useState('')
  const [runMode, setRunMode] = useState<'evaluate' | 'execute'>('evaluate')
  const [output, setOutput] = useState('')
  const [flowchart, setFlowchart] = useState<string | null>(null)
  const [measurementData, setMeasurementData] = useState<MeasurementData[] | undefined>(undefined)
  const [designData, setDesignData] = useState<DesignData | undefined>(undefined)
  const [activeTab, setActiveTab] = useState<TabKey>('code')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [generatedFiles, setGeneratedFiles] = useState<string[]>([])
  const [instructionPrompt, setInstructionPrompt] = useState<string | null>(null)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const workspaceRef = useRef<BlocklyWorkspaceHandle>(null)
  const eventSourceRef = useRef<EventSource | null>(null)

  const handleInstructionResponse = useCallback(async (value: string) => {
    console.log('[DEBUG] handleInstructionResponse called', { sessionId, value })
    if (!sessionId) {
      console.error('[DEBUG] No sessionId - cannot respond')
      return
    }
    setInstructionPrompt(null)
    setOutput(prev => prev + `\n> ${value || '[Done]'}\n`)
    try {
      console.log('[DEBUG] Sending response to backend...')
      const result = await respondToExecution(sessionId, value)
      console.log('[DEBUG] Response sent successfully', result)
    } catch (err) {
      console.error('[DEBUG] Failed to send response:', err)
      setError('Failed to send response to server')
    }
  }, [sessionId])

  const handleAbort = async () => {
    if (!sessionId) return
    
    try {
      await abortExecution(sessionId)
      if (eventSourceRef.current) {
        eventSourceRef.current.close()
        eventSourceRef.current = null
      }
      setIsLoading(false)
      setSessionId(null)
      setInstructionPrompt(null)
      setOutput(prev => prev + '\n[Aborted by user]\n')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      setError(`Failed to abort: ${message}`)
    }
  }

  const handleRunInteractive = async (xml: string) => {
    setIsLoading(true)
    setError('')
    setOutput('Starting experiment...\n')
    setActiveTab('output')

    try {
      const startResult = await startInteractiveExecution(xml, runMode)
      if (!startResult.success) {
        setError(startResult.error || 'Failed to start execution')
        setIsLoading(false)
        return
      }

      setSessionId(startResult.session_id!)
      setGeneratedCode(startResult.python_code || '')
      setMeasurementData(startResult.measurement_data)
      setDesignData(startResult.design_data)

      const es = new EventSource(getExecutionStreamUrl(startResult.session_id!))
      eventSourceRef.current = es

      es.onmessage = (event) => {
        const data = JSON.parse(event.data)

        switch (data.type) {
          case 'input_required':
            setInstructionPrompt(data.prompt)
            break
          case 'measurement_structure':
            // Receive measurement table structure early in Execute mode
            console.log('[DEBUG] Received measurement_structure:', data)
            if (data.flowchart_svg) setFlowchart(data.flowchart_svg)
            if (data.csv_measurement_data) {
              console.log('[DEBUG] Setting measurement data:', data.csv_measurement_data)
              setMeasurementData(data.csv_measurement_data)
              // Switch to Data tab so user can see and fill the table
              setActiveTab('data')
            }
            if (data.csv_design_data) {
              console.log('[DEBUG] Setting design data:', data.csv_design_data)
              setDesignData(data.csv_design_data)
            }
            break
          case 'output':
            setOutput(prev => prev + data.text + '\n')
            break
          case 'complete':
            console.log('[DEBUG] Execution complete:', data)
            setOutput(data.output || 'Execution completed successfully')
            if (data.flowchart_svg) setFlowchart(data.flowchart_svg)
            if (data.generated_files) setGeneratedFiles(data.generated_files)
            // Update measurement data with actual values from CSV
            if (data.csv_measurement_data) {
              console.log('[DEBUG] Updating measurement data with actual values:', data.csv_measurement_data)
              setMeasurementData(data.csv_measurement_data)
            }
            if (data.csv_design_data) {
              console.log('[DEBUG] Updating design data with actual values:', data.csv_design_data)
              setDesignData(data.csv_design_data)
            }
            setIsLoading(false)
            setSessionId(null)
            es.close()
            eventSourceRef.current = null
            break
          case 'error':
            setError(data.message || 'Execution error')
            setIsLoading(false)
            setSessionId(null)
            es.close()
            eventSourceRef.current = null
            break
        }
      }

      es.onerror = () => {
        setError('Connection to execution lost')
        setIsLoading(false)
        setSessionId(null)
        es.close()
        eventSourceRef.current = null
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      setError(`Failed to start execution: ${message}`)
      setIsLoading(false)
    }
  }

  const handleRun = async () => {
    if (!workspaceRef.current) {
      setError('Workspace not initialized')
      return
    }

    const xml = workspaceRef.current.getWorkspaceXml()
    if (!xml || xml.trim() === '<xml xmlns="https://developers.google.com/blockly/xml"></xml>') {
      setError('No blocks in workspace')
      return
    }

    if (runMode === 'execute') {
      await handleRunInteractive(xml)
      return
    }

    setIsLoading(true)
    setError('')
    setOutput('Running experiment...')
    setActiveTab('output')

    try {
      const result = await compileAndExecute(xml, runMode)

      if (result.success) {
        setGeneratedCode(result.python_code || '')
        setFlowchart(result.flowchart_svg || null)
        setOutput(result.logs || 'Execution completed successfully')
        setMeasurementData(result.measurement_data)
        setDesignData(result.design_data)
        if (result.generated_files) setGeneratedFiles(result.generated_files)
        setError('')
      } else {
        setError(result.error || 'Execution failed')
        setGeneratedCode(result.python_code || '')
        setOutput(result.logs || '')
        setMeasurementData(undefined)
        setDesignData(undefined)
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      setError(`Failed to execute: ${message}`)
      setMeasurementData(undefined)
      setDesignData(undefined)
    } finally {
      setIsLoading(false)
    }
  }

  const handleExampleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const exampleKey = event.target.value as keyof typeof EXAMPLES
    if (exampleKey && EXAMPLES[exampleKey]) {
      setError('')
      setGeneratedCode('')
      setFlowchart(null)
      setOutput('')
      setMeasurementData(undefined)
      workspaceRef.current?.loadExample(EXAMPLES[exampleKey].xml)
      setTimeout(() => {
        event.target.value = ''
      }, 100)
    }
  }

  const handleLoadSavedExperiment = (xml: string) => {
    setError('')
    setGeneratedCode('')
    setFlowchart(null)
    setOutput('')
    setMeasurementData(undefined)
    workspaceRef.current?.loadExample(xml)
  }

  const handleSaveCurrentExperiment = () => {
    return workspaceRef.current?.getWorkspaceXml() || null
  }

  return (
    <div className="app">
      <div className="workspace-header">
        <div className="header-left">
          <h2>FEDT Visual Editor</h2>
          <SavedExperiments 
            onLoad={handleLoadSavedExperiment}
            onSave={handleSaveCurrentExperiment}
          />
          <FileManager />
          <select className="example-selector" onChange={handleExampleChange}>
            <option value="">Load Example...</option>
            {/* <option value="human_centered_demo">Human-Centered Demo</option>
            <option value="separation_of_concerns">Separation of Concerns</option> */}
            <option value="test_simple_laser_cut">Simple Laser Cut</option>
            {/* <option value="doe_print_shrinkage">Print Shrinkage (DOE)</option> */}
            <option value="print_consistency">Print Consistency Test</option>
            <option value="doe_print_shrinkage_v2">Print Shrinkage</option>
            <option value="doe_force_at_break">Force at Break</option>
            <option value="doe_paint_layers">Paint Layers</option>
            <option value="doe_user_assembly_time">User Assembly Time</option>
            <option disabled>──────────</option>
            <option value="airlogic_bend_radius">AirLogic OR Bend Radius</option>
            <option value="airlogic_gate_types">AirLogic Airflow Gate Types</option>
            <option value="circwood_grain_direction">CircWood Grain Direction</option>
            <option value="circwood_materials">CircWood Test Materials</option>
            <option value="circwood_focal_height">CircWood Height vs Focal Point</option>
            <option value="electripop_physical_inflation">ElectriPop: Physical Inflation</option>
            <option value="blowfab_incision_number">BlowFab: Effect of Incision Number</option>
            <option value="blowfab_interplate_distance">BlowFab: Interplate Distance</option>
            <option value="fabhydro_pneumatic_vs_hydraulic">FabHydro Pneumatic vs Hydraulic</option>
            <option value="fabhydro_resin_types">FabHydro: Resin Types</option>
            <option value="fabhydro_min_wall_spacing">FabHydro: Min Wall Thickness</option>
            <option disabled>──────────</option>
            <option value="aline_cross_section_ratios">Aline: Cross Section Ratios</option>
            <option value="metamaterials_density_materials">Metamaterials: Density and Materials</option>
            <option value="knitpicking_texture_comparison">KnitPicking: Texture Comparison</option>
            <option value="gid_materials_lighting">G-ID: Materials & Lighting</option>
            <option value="speerloom_weaving_quality">SPEERLoom: Weaving Quality</option>
            <option value="trilaterate_placement_response">Trilaterate: Placement Response</option>
            <option value="designmouldgrow_geometric_features">DesignMouldGrow: Geometric Features</option>
            <option disabled>──────────</option>
            <option value="test_print_shrinkage">Print Shrinkage Test</option>
            <option value="test_force_at_break">Force at Break Test</option>
            <option value="test_paint_layers">Paint Layers Test</option>
            <option value="test_paint_layers_original">Paint Layers (Original)</option>
            <option value="test_user_assembly_time">User Assembly Time</option>
          </select>
        </div>

        <div className="header-center">
          <button
            className="btn btn-run"
            onClick={handleRun}
            disabled={isLoading}
          >
            <span>{isLoading ? '...' : '▶'}</span> {isLoading ? 'Running' : 'Run'}
          </button>
        </div>

        <div className="header-right">
          <select
            className="example-selector"
            value={runMode}
            onChange={(e) => setRunMode(e.target.value as 'evaluate' | 'execute')}
            title="Run mode"
          >
            <option value="evaluate">Evaluate</option>
            <option value="execute">Execute</option>
          </select>
          <button className="btn-clear" onClick={() => {
            if (window.confirm('Clear all blocks?')) {
              workspaceRef.current?.clear()
            }
          }}>Clear</button>
        </div>
      </div>

      {error && (
        <div className="error-banner">
          Error: {error}
        </div>
      )}
      
      <div className="content-area">
        <div className="left-section">
          <div className="section-banner">
            <h3>Blockly Editor</h3>
          </div>
          <div className="workspace-area">
            <BlocklyWorkspace 
              ref={workspaceRef}
              onCodeChange={setGeneratedCode}
            />
          </div>
        </div>
        
        <div className="right-section">
          <div className="tab-bar">
            <button 
              className={`tab-btn ${activeTab === 'code' ? 'active' : ''}`}
              onClick={() => setActiveTab('code')}
            >
              Python Code
            </button>
            <button 
              className={`tab-btn ${activeTab === 'output' ? 'active' : ''}`}
              onClick={() => setActiveTab('output')}
            >
              Output
            </button>
            <button 
              className={`tab-btn ${activeTab === 'flowchart' ? 'active' : ''}`}
              onClick={() => setActiveTab('flowchart')}
            >
              Flowchart
            </button>
            <button 
              className={`tab-btn ${activeTab === 'data' ? 'active' : ''}`}
              onClick={() => setActiveTab('data')}
            >
              Data
            </button>
            <button 
              className={`tab-btn ${activeTab === 'files' ? 'active' : ''}`}
              onClick={() => setActiveTab('files')}
            >
              Files
            </button>
          </div>

          <div className="panel-content">
            {activeTab === 'code' && <CodePanel code={generatedCode} />}
            {activeTab === 'output' && <OutputPanel output={output} />}
            {activeTab === 'flowchart' && <FlowchartPanel flowchart={flowchart} />}
            {activeTab === 'data' && <DataPanel data={measurementData} designData={designData} />}
            {activeTab === 'files' && <OutputFilesPanel generatedFiles={generatedFiles} />}
          </div>
        </div>
      </div>

      {instructionPrompt && (
        <InstructionModal
          prompt={instructionPrompt}
          onRespond={handleInstructionResponse}          onAbort={handleAbort}        />
      )}
    </div>
  )
}

export default App
