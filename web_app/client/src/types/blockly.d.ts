// Blockly is loaded via CDN in index.html and available as window.Blockly
declare namespace Blockly {
  function inject(container: Element, options: Record<string, unknown>): Workspace
  namespace Xml {
    function workspaceToDom(workspace: Workspace): Element
    function domToText(dom: Element): string
    function domToWorkspace(dom: Element, workspace: Workspace): void
  }
  namespace utils {
    namespace xml {
      function textToDom(text: string): Element
    }
  }
  class Workspace {
    addChangeListener(callback: () => void): void
    getTopBlocks(ordered: boolean): Block[]
    getVariableById(id: string): { name: string } | null
    clear(): void
    dispose(): void
  }
  class Block {
    type: string
    id: string
    getFieldValue(name: string): string
    getInputTargetBlock(name: string): Block | null
    getNextBlock(): Block | null
    getInput(name: string): { connection?: unknown } | null
    isInsertionMarker(): boolean
    workspace: Workspace
    itemCount_?: number
  }
  class FieldTextInput {
    constructor(text: string)
  }
  class FieldNumber {
    constructor(value: number, min?: number, max?: number)
  }
  class FieldVariable {
    constructor(name: string)
  }
  const Blocks: Record<string, { init: () => void }>
}

interface Window {
  Blockly: typeof Blockly
}
