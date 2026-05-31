import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { generatePython } from '../../generatePython';
import type { BlocklyWorkspaceHandle } from '../../types/fedt';
import './BlocklyWorkspace.css';

interface BlocklyWorkspaceProps {
  onCodeChange: (code: string) => void;
}

const BlocklyWorkspace = forwardRef<BlocklyWorkspaceHandle, BlocklyWorkspaceProps>(
  ({ onCodeChange }, ref) => {
  const blocklyDiv = useRef<HTMLDivElement>(null);
  const workspace = useRef<Blockly.Workspace | null>(null);

  useEffect(() => {
    if (blocklyDiv.current && !workspace.current && window.Blockly) {
      workspace.current = window.Blockly.inject(blocklyDiv.current, {
        toolbox: getToolbox(),
        grid: { spacing: 20, length: 3, colour: '#ccc', snap: true },
        zoom: { controls: true, wheel: true, startScale: 1.0, maxScale: 3, minScale: 0.3, scaleSpeed: 1.2 },
        trashcan: true
      });

      workspace.current.addChangeListener(() => {
        if (onCodeChange && workspace.current) {
          onCodeChange(generatePython(workspace.current));
        }
      });
    }

    return () => {
      if (workspace.current) {
        workspace.current.dispose();
        workspace.current = null;
      }
    };
  }, [onCodeChange]);

  const getToolbox = () => {
    return `
      <xml xmlns="https://developers.google.com/blockly/xml" id="toolbox" style="display: none">
        
        <!-- ================== EXPERIMENT DEFINITION ================== -->
        <label text="EXPERIMENT DEFINITION" web-class="toolbox-section-header"></label>
        
        <category name="Experiment Setup" colour="#5C81A6">
            <block type="fedt_experiment"></block>
            <block type="iteration_block"></block>
            <block type="summarize_function"></block>
        </category>
        
        <category name="Factors & Nestedness" colour="#D63384">
            <block type="define_factor"></block>
            <!-- <block type="get_factor_value"></block> -->
        </category>
        
        <!-- <category name="Experimental Design" colour="#C1558B">
            <block type="full_factorial"></block>
            <block type="iteration_block"></block>
        </category> -->
        
        <sep gap="16"></sep>
        
        <!-- ================== EXECUTION SETUP ================== -->
        <label text="EXECUTION SETUP" web-class="toolbox-section-header"></label>
        
        <category name="Artifact Design" colour="#5CA699">
            <block type="geometry_file"></block>
            <block type="geometry_file_dynamic"></block>
            <block type="svg_editor_design"></block>
            <block type="create_rectangle"></block>
            <block type="create_circle"></block>
            <block type="stl_cube"></block>
            <block type="stl_rotate"></block>
            <block type="svg_editor"></block>
        </category>
        
        <category name="Fabrication" colour="#8B6F8B">
            <block type="printer_fab">
              <value name="MATERIAL"><shadow type="text"><field name="TEXT">PLA</field></shadow></value>
              <value name="INFILL_PATTERN"><shadow type="text"><field name="TEXT">honeycomb</field></shadow></value>
              <value name="INFILL_DENSITY"><shadow type="math_number"><field name="NUM">20</field></shadow></value>
            </block>
            <block type="laser_fab">
              <value name="MATERIAL"><shadow type="text"><field name="TEXT">wood</field></shadow></value>
              <value name="POWER"><shadow type="math_number"><field name="NUM">100</field></shadow></value>
              <value name="SPEED"><shadow type="math_number"><field name="NUM">50</field></shadow></value>
            </block>
            <block type="knitting_machine_knit"></block>
            <block type="loom_type_selector"></block>
            <block type="loom_fab">
              <value name="LOOM_TYPE"><block type="loom_type_selector"><field name="LOOM_TYPE">SPEERLoom</field></block></value>
              <value name="GEOMETRY"><shadow type="geometry_file"><field name="FILENAME">pattern.csv</field></shadow></value>
            </block>
            <block type="human_post_process"></block>
        </category>
        
        <category name="Process Instructions" colour="#7A8BA6">
            <block type="instruction"></block>
            <block type="human_confirm"></block>
        </category>
        
        <category name="Measurement" colour="#A6815C">
            <!-- <block type="observe_outcome">
              <value name="UNIT"><shadow type="text"><field name="TEXT">Newtons</field></shadow></value>
            </block> -->
            <block type="measure_custom"></block>
            <block type="batch_measurements"></block>
            <block type="immediate_measurements"></block>
            <block type="measure_size"></block>
            <block type="measure_weight"></block>
            <block type="measure_time"></block>
            <block type="measure_angle"></block>
            <block type="measure_truefalse"></block>
            <block type="measure_pressure"></block>
            <block type="measure_airflow"></block>
            <block type="measure_resistance"></block>
            <block type="human_judge"></block>
            <block type="take_picture"></block>
        </category>
        
        <sep gap="16"></sep>
        
        <!-- ================== PROGRAMMING UTILITIES ================== -->
        <label text="PROGRAMMING UTILITIES" web-class="toolbox-section-header"></label>
        
        <category name="Control Flow" colour="#5CA65C">
            <block type="parallel_loop"></block>
            <block type="series_loop"></block>
            <block type="if_else"></block>
            <!-- <block type="comparison"></block> -->
            <block type="while_loop"></block>
            <block type="shuffle_block"></block>
            <block type="random_choice"></block>
        </category>
        
        <category name="Variables" colour="#A65C68" custom="VARIABLE"></category>
        
        <category name="Logic" colour="#5C81A6">
            <block type="controls_if"></block>
            <block type="logic_compare"></block>
            <block type="logic_operation"></block>
            <block type="logic_boolean"></block>
        </category>
        
        <category name="Math" colour="#5CA65C">
            <block type="math_number"></block>
            <block type="math_arithmetic"></block>
            <block type="range_block"></block>
            <block type="arange_block"></block>
        </category>
        
        <category name="Lists" colour="#745CA6">
            <block type="lists_create_with"></block>
            <block type="lists_create_empty"></block>
            <block type="lists_getIndex"></block>
        </category>
        
        <category name="Text" colour="#5CA68D">
            <block type="text"></block>
            <block type="text_join"></block>
        </category>
    </xml>
    `;
  };

  const handleClear = () => {
    if (workspace.current) {
      workspace.current.clear();
    }
  };

  const loadExample = (exampleXml: string) => {
    if (!workspace.current || !window.Blockly) {
      console.error('Workspace or Blockly not initialized');
      return;
    }

    try {
      workspace.current.clear();
      const xml = window.Blockly.utils.xml.textToDom(exampleXml);
      window.Blockly.Xml.domToWorkspace(xml, workspace.current);
      workspace.current.scrollCenter();
    } catch (error) {
      console.error('Error loading example:', error);
    }
  };

  const getWorkspaceXml = (): string => {
    if (!workspace.current || !window.Blockly) return '';
    const dom = window.Blockly.Xml.workspaceToDom(workspace.current);
    return window.Blockly.Xml.domToText(dom);
  };

  useImperativeHandle(ref, () => ({
    clear: handleClear,
    loadExample,
    getWorkspaceXml,
  }));

  return (
    <div className="blockly-workspace-container">
      <div ref={blocklyDiv} className="blockly-workspace"></div>
    </div>
  );
});

export default BlocklyWorkspace;
