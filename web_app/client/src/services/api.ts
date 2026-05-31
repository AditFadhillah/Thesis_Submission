import axios from 'axios'
import type { CompileResponse, ExecuteResponse, InteractiveStartResponse } from '../types/fedt'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 95000,
})

export async function compileBlocks(
  xml: string,
  mode: string = 'evaluate'
): Promise<CompileResponse> {
  const response = await api.post<CompileResponse>('/compile', { xml, mode })
  return response.data
}

export async function executeCode(
  pythonCode: string,
  mode: string = 'evaluate'
): Promise<ExecuteResponse> {
  const response = await api.post<ExecuteResponse>('/execute', {
    python_code: pythonCode,
    mode,
  })
  return response.data
}

export async function compileAndExecute(
  xml: string,
  mode: string = 'evaluate'
): Promise<ExecuteResponse> {
  const response = await api.post<ExecuteResponse>('/compile-and-execute', {
    xml,
    mode,
  })
  return response.data
}

export async function healthCheck(): Promise<{ status: string }> {
  const response = await api.get('/health')
  return response.data
}

export async function startInteractiveExecution(
  xml: string,
  mode: string = 'execute'
): Promise<InteractiveStartResponse> {
  const response = await api.post<InteractiveStartResponse>('/run-interactive', {
    xml,
    mode,
  })
  return response.data
}

export async function respondToExecution(
  sessionId: string,
  value: string = ''
): Promise<{ success: boolean }> {
  const response = await api.post(`/execution-respond/${sessionId}`, { value })
  return response.data
}

export async function abortExecution(
  sessionId: string
): Promise<{ success: boolean }> {
  const response = await api.post(`/execution-abort/${sessionId}`)
  return response.data
}

export function getExecutionStreamUrl(sessionId: string): string {
  return `/api/execution-stream/${sessionId}`
}

export interface GeometryFileInfo {
  name: string
  type: string
}

export async function listGeometryFiles(): Promise<GeometryFileInfo[]> {
  const response = await api.get<{ files: GeometryFileInfo[] }>('/geometry-files')
  return response.data.files
}

export async function uploadGeometryFile(file: File): Promise<{ success: boolean; filename?: string; error?: string }> {
  const formData = new FormData()
  formData.append('file', file)
  const response = await api.post('/upload-geometry', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return response.data
}

export async function deleteGeometryFile(filename: string): Promise<{ success: boolean }> {
  const response = await api.delete(`/geometry-files/${encodeURIComponent(filename)}`)
  return response.data
}

// ---------------------------------------------------------------------------
// Output files (generated CSV, XML flowcharts, gcode, etc.)
// ---------------------------------------------------------------------------

export interface OutputFileInfo {
  name: string
  type: string
}

export async function listOutputFiles(): Promise<OutputFileInfo[]> {
  const response = await api.get<{ files: OutputFileInfo[] }>('/output-files')
  return response.data.files
}

export async function downloadOutputFile(filename: string): Promise<Blob> {
  const response = await api.get(`/output-files/${filename}`, {
    responseType: 'blob',
  })
  return response.data
}

export async function deleteOutputFile(filename: string): Promise<{ success: boolean }> {
  const response = await api.delete(`/output-files/${filename}`)
  return response.data
}
