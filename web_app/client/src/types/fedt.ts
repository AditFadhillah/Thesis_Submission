// Type definitions for FEDT blocks and API responses

export interface MeasurementData {
  columns: string[]
  rows: string[][]
  sample_columns_count?: number
}

export interface DesignData {
  columns: string[]
  rows: string[][]
}

export interface CompileResponse {
  success: boolean
  python_code: string
  error?: string
}

export interface ExecuteResponse {
  success: boolean
  python_code?: string
  flowchart_svg?: string
  csv_data?: string
  gcode?: string
  logs?: string
  measurement_data?: MeasurementData[]
  design_data?: DesignData
  generated_files?: string[]
  error?: string
}

export interface ExampleDefinition {
  name: string
  xml: string
}

export interface BlocklyWorkspaceHandle {
  clear: () => void
  loadExample: (xml: string) => void
  getWorkspaceXml: () => string
}

export interface InteractiveStartResponse {
  success: boolean
  session_id?: string
  python_code?: string
  measurement_data?: MeasurementData[]
  design_data?: DesignData
  error?: string
}
