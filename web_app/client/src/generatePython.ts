// FEDT Python Code Generator
// Reads blocks directly from the Blockly workspace - no Blockly generator API used.

type AnyBlock = Blockly.Block;

const INDENT = '    ';

function getField(block: AnyBlock, name: string): string {
  return block.getFieldValue(name) || '';
}

function getVarName(block: AnyBlock, fieldName = 'VAR'): string {
  const id = block.getFieldValue(fieldName);
  const variable = block.workspace?.getVariableById(id);
  return variable ? variable.name : id;
}

function getStatementCode(block: AnyBlock, name: string, indentLevels = 1): string {
  const child = block.getInputTargetBlock(name);
  if (!child) return INDENT.repeat(indentLevels) + 'pass\n';
  return blockListToCode(child, indentLevels);
}

function getValueCode(block: AnyBlock, name: string): string {
  const child = block.getInputTargetBlock(name);
  if (!child) return 'None';
  return valueToCode(child);
}

function blockListToCode(block: AnyBlock, indentLevels: number): string {
  let code = '';
  let current: AnyBlock | null = block;
  while (current) {
    code += blockToCode(current, indentLevels);
    current = current.getNextBlock();
  }
  return code;
}

function valueToCode(block: AnyBlock): string {
  if (!block) return 'None';
  switch (block.type) {
    case 'math_number':
      return String(getField(block, 'NUM') || '0');
    case 'text':
      return `"${getField(block, 'TEXT').replace(/"/g, '\\"')}"`;
    case 'logic_boolean':
      return getField(block, 'BOOL') === 'TRUE' ? 'True' : 'False';
    case 'variables_get':
      return getVarName(block);
    case 'range_block': {
      const start: string = getValueCode(block, 'START');
      const end: string = getValueCode(block, 'END');
      const startVal = (start === 'None' || start === '') ? '0' : start;
      const endVal = (end === 'None' || end === '') ? '0' : end;
      return `range(${startVal}, ${endVal})`;
    }
    case 'arange_block': {
      const start: string = getValueCode(block, 'START');
      const end: string = getValueCode(block, 'END');
      const step: string = getValueCode(block, 'STEP');
      const startVal = (start === 'None' || start === '') ? '0' : start;
      const endVal = (end === 'None' || end === '') ? '0' : end;
      const stepVal = (step === 'None' || step === '') ? '1' : step;
      return `list(arange(${startVal}, ${endVal}+include_last, ${stepVal}))`;
    }
    case 'shuffle_block': {
      const listValue: string = getValueCode(block, 'LIST');
      return `shuffle(list(${listValue}))`;
    }
    case 'random_choice': {
      const listValue: string = getValueCode(block, 'LIST');
      return `random.choice(${listValue})`;
    }
    case 'list_multiply': {
      const listValue: string = getValueCode(block, 'LIST');
      const count: string = getValueCode(block, 'COUNT');
      return `${listValue} * ${count}`;
    }
    case 'list_concatenate': {
      const list1: string = getValueCode(block, 'LIST1');
      const list2: string = getValueCode(block, 'LIST2');
      return `${list1} + ${list2}`;
    }
    case 'enumerate_block': {
      const listValue: string = getValueCode(block, 'LIST');
      return `enumerate(${listValue})`;
    }
    case 'list_get_index': {
      const listValue: string = getValueCode(block, 'LIST');
      const index: string = getValueCode(block, 'INDEX');
      return `${listValue}[${index}]`;
    }
    case 'comparison': {
      const a: string = getValueCode(block, 'A');
      const b: string = getValueCode(block, 'B');
      const op: string = getField(block, 'OP');
      return `${a} ${op} ${b}`;
    }
    case 'lists_create_with': {
      const items: string[] = [];
      for (let i = 0; i < (block.itemCount_ ?? 0); i++) items.push(getValueCode(block, `ADD${i}`));
      return `[${items.join(', ')}]`;
    }
    case 'lists_create_empty':
      return '[]';
    case 'text_join': {
      const parts: string[] = [];
      const itemCount = (block as any).itemCount_ ?? 0;
      for (let i = 0; i < itemCount; i++) {
        const part = getValueCode(block, `ADD${i}`);
        parts.push(`str(${part})`);
      }
      return parts.length > 0 ? parts.join(' + ') : '""';
    }
    case 'geometry_file':
      return `GeometryFile("${getField(block, 'FILENAME').replace(/"/g, '\\"')}")`;
    case 'geometry_file_dynamic': {
      const fname = getValueCode(block, 'FILENAME');
      return `GeometryFile("uploaded/" + ${fname} if "/" not in ${fname} else ${fname})`;
    }
    case 'loom_type_selector':
      return getField(block, 'LOOM_TYPE') || 'SPEERLoom';
    case 'stl_cube':
      return `StlEditor.cube((${getValueCode(block, 'LENGTH')}, ${getValueCode(block, 'WIDTH')}, ${getValueCode(block, 'HEIGHT')}))`;
    case 'stl_modify': {
      const geometry = getValueCode(block, 'GEOMETRY');
      const modificationType = getField(block, 'MODIFICATION_TYPE').replace(/"/g, '\\"');
      const param = getValueCode(block, 'PARAM');
      return `StlEditor.modify_design(${geometry}, "${modificationType}", ${param})`;
    }
    case 'stl_rotate': {
      const geometry = getValueCode(block, 'GEOMETRY');
      const angle = getValueCode(block, 'ANGLE');
      return `StlEditor.rotate(${geometry}, ${angle})`;
    }
    case 'svg_editor':
      return `SvgEditor.build_geometry(${getValueCode(block, 'FUNCTION')}, CAD_vars=${getValueCode(block, 'VARS')})`;
    case 'create_rectangle': {
      const length = getValueCode(block, 'LENGTH');
      const width = getValueCode(block, 'WIDTH');
      return `lambda: rectangle(${length}, ${width})`;
    }
    case 'create_circle': {
      const radius = getValueCode(block, 'RADIUS');
      return `lambda: circle(${radius})`;
    }
    case 'svg_editor_design': {
      const func = getValueCode(block, 'FUNCTION');
      return `SvgEditor.build_geometry(${func})`;
    }
    case 'logic_compare': {
      const OPS: Record<string, string> = { EQ: '==', NEQ: '!=', LT: '<', LTE: '<=', GT: '>', GTE: '>=' };
      return `${getValueCode(block, 'A')} ${OPS[getField(block, 'OP')] || '=='} ${getValueCode(block, 'B')}`;
    }
    case 'logic_operation':
      return `${getValueCode(block, 'A')} ${getField(block, 'OP') === 'AND' ? 'and' : 'or'} ${getValueCode(block, 'B')}`;
    case 'math_arithmetic': {
      const OPS: Record<string, string> = { ADD: '+', MINUS: '-', MULTIPLY: '*', DIVIDE: '/', POWER: '**' };
      return `${getValueCode(block, 'A')} ${OPS[getField(block, 'OP')] || '+'} ${getValueCode(block, 'B')}`;
    }
    case 'get_factor_value': {
      const runVar = getVarName(block, 'RUN_VAR');
      const factorName = getField(block, 'FACTOR_NAME').replace(/"/g, '\\"');
      return `${runVar}["${factorName}"]`;
    }
    default:
      return `"[unknown: ${block.type}]"`;
  }
}

function blockToCode(block: AnyBlock, indentLevels: number): string {
  if (!block || block.isInsertionMarker()) return '';
  const pad = INDENT.repeat(indentLevels);

  switch (block.type) {
    case 'fedt_experiment': {
      const name = getField(block, 'NAME') || 'my_experiment';
      const body = getStatementCode(block, 'BODY', 1);
      return `@fedt_experiment\ndef ${name}():\n${body}\n`;
    }
    case 'summarize_function':
      return `${pad}summarize(${getValueCode(block, 'DATA')})\n`;

    case 'parallel_loop': {
      const body = getStatementCode(block, 'DO', indentLevels + 1);
      return `${pad}for ${getVarName(block)} in Parallel(${getValueCode(block, 'LIST')}):\n${body}`;
    }
    case 'series_loop': {
      const body = getStatementCode(block, 'DO', indentLevels + 1);
      return `${pad}for ${getVarName(block)} in Series(${getValueCode(block, 'LIST')}):\n${body}`;
    }
    case 'while_loop': {
      const body = getStatementCode(block, 'DO', indentLevels + 1);
      return `${pad}while ${getValueCode(block, 'CONDITION')}:\n${body}`;
    }
    case 'if_else': {
      const ifBody = getStatementCode(block, 'IF_DO', indentLevels + 1);
      const elseBody = getStatementCode(block, 'ELSE_DO', indentLevels + 1);
      let code = `${pad}if ${getValueCode(block, 'CONDITION')}:\n${ifBody}`;
      if (elseBody.trim()) {
        code += `${pad}else:\n${elseBody}`;
      }
      return code;
    }
    case 'assign_variable': {
      return `${pad}${getVarName(block)} = ${getValueCode(block, 'VALUE')}\n`;
    }
    case 'controls_if': {
      let code = '';
      let n = 0;
      while (block.getInput('IF' + n)) {
        const body = getStatementCode(block, 'DO' + n, indentLevels + 1);
        code += `${pad}${n === 0 ? 'if' : 'elif'} ${getValueCode(block, 'IF' + n)}:\n${body}`;
        n++;
      }
      if (block.getInput('ELSE')) {
        code += `${pad}else:\n${getStatementCode(block, 'ELSE', indentLevels + 1)}`;
      }
      return code;
    }

    case 'printer_fab': {
      const args = [getValueCode(block, 'GEOMETRY')];
      const material = getValueCode(block, 'MATERIAL');
      const infill = getValueCode(block, 'INFILL_PATTERN');
      const density = getValueCode(block, 'INFILL_DENSITY');
      const bottomAngle = getValueCode(block, 'BOTTOM_LINE_ANGLE');
      const bottomWidth = getValueCode(block, 'BOTTOM_LINE_WIDTH');
      if (material && material !== 'None') args.push(`material=${material}`);
      if (infill && infill !== 'None') args.push(`infill_pattern=${infill}`);
      if (density && density !== 'None') args.push(`infill_density=${density}`);
      if (bottomAngle && bottomAngle !== 'None') args.push(`bottom_line_angle=${bottomAngle}`);
      if (bottomWidth && bottomWidth !== 'None') args.push(`bottom_line_width=${bottomWidth}`);
      return `${pad}${getVarName(block)} = Printer.fab(${args.join(', ')})\n`;
    }
    case 'laser_fab': {
      const args = [getValueCode(block, 'GEOMETRY')];
      const material = getValueCode(block, 'MATERIAL');
      const coating = getValueCode(block, 'COATING');
      const focalHeight = getValueCode(block, 'FOCAL_HEIGHT');
      const power = getValueCode(block, 'POWER');
      const speed = getValueCode(block, 'SPEED');
      if (material && material !== 'None') args.push(`material=${material}`);
      if (coating && coating !== 'None') args.push(`coating=${coating}`);
      if (focalHeight && focalHeight !== 'None') args.push(`focal_height_mm=${focalHeight}`);
      if (power && power !== 'None') args.push(`power=${power}`);
      if (speed && speed !== 'None') args.push(`speed=${speed}`);
      return `${pad}${getVarName(block)} = Laser.fab(${args.join(', ')})\n`;
    }
    case 'human_post_process': {
      const instruction = getValueCode(block, 'INSTRUCTION');
      return `${pad}${getVarName(block)} = Human.post_process(${getVarName(block, 'OBJECT')}, ${instruction})\n`;
    }
    case 'human_confirm': {
      // Note: Human.confirm() doesn't exist in FEDT - using is_reasonable() as closest match
      return `${pad}${getVarName(block, 'OBJECT')} = Human.is_reasonable(${getVarName(block, 'OBJECT')})\n`;
    }
    case 'knitting_machine_knit': {
      const pattern = getValueCode(block, 'PATTERN');
      return `${pad}${getVarName(block)} = KnittingMachine.knit(${pattern})\n`;
    }
    case 'loom_fab': {
      const loomType = getValueCode(block, 'LOOM_TYPE');
      const pattern = getValueCode(block, 'PATTERN');
      return `${pad}${getVarName(block)} = ${loomType}.fab(${pattern})\n`;
    }

    case 'batch_measurements':
      return `${pad}${getVarName(block)} = BatchMeasurements.empty()\n`;
    case 'immediate_measurements':
      return `${pad}${getVarName(block)} = ImmediateMeasurements.empty()\n`;
    case 'measure_size':
      return `${pad}${getVarName(block, 'MEASUREMENTS')} += Calipers.measure_size(${getVarName(block, 'OBJECT')}, "${getField(block, 'DIMENSION').replace(/"/g, '\\"')}")\n`;
    case 'measure_weight':
      return `${pad}${getVarName(block, 'MEASUREMENTS')} += Scale.measure_weight(${getVarName(block, 'OBJECT')}, "${getField(block, 'LABEL').replace(/"/g, '\\"')}")\n`;
    case 'measure_time':
      return `${pad}${getVarName(block, 'MEASUREMENTS')} += Stopwatch.measure_time(${getVarName(block, 'OBJECT')}, "${getField(block, 'LABEL').replace(/"/g, '\\"')}")\n`;
    case 'take_picture':
      return `${pad}${getVarName(block, 'MEASUREMENTS')} += Camera.take_picture(${getVarName(block, 'OBJECT')}, "${getField(block, 'LABEL').replace(/"/g, '\\"')}")\n`;
    case 'measure_airflow':
      return `${pad}${getVarName(block, 'MEASUREMENTS')} += Anemometer.measure_airflow(${getVarName(block, 'OBJECT')}, ${getValueCode(block, 'LABEL')})\n`;
    case 'measure_resistance':
      return `${pad}${getVarName(block, 'MEASUREMENTS')} += Multimeter.measure_resistance(${getVarName(block, 'OBJECT')})\n`;
    case 'human_judge': {
      const obj = getValueCode(block, 'OBJECT');
      const aspect = getValueCode(block, 'ASPECT');
      const aspectVal = (aspect === 'None') ? '"whole object"' : aspect;
      return `${pad}${getVarName(block, 'MEASUREMENTS')} += Human.judge_something(${obj}, ${aspectVal})\n`;
    }
    case 'measure_angle':
      return `${pad}${getVarName(block, 'MEASUREMENTS')} += Protractor.measure_angle(${getVarName(block, 'OBJECT')}, "${getField(block, 'LABEL').replace(/"/g, '\\"')}")\n`;
    case 'measure_truefalse':
      return `${pad}${getVarName(block, 'MEASUREMENTS')} += TrueFalser.decide_truefalse(${getVarName(block, 'OBJECT')}, "${getField(block, 'QUESTION').replace(/"/g, '\\"')}")\n`;
    case 'measure_pressure':
      return `${pad}${getVarName(block, 'MEASUREMENTS')} += PressureSensor.measure_pressure(${getVarName(block, 'OBJECT')}, "${getField(block, 'LABEL').replace(/"/g, '\\"')}")\n`;

    case 'observe_outcome': {
      const label = getField(block, 'LABEL').replace(/"/g, '\\"');
      const measType = getField(block, 'TYPE') || 'WEIGHT';
      const obj = getVarName(block, 'OBJECT');
      const meas = getVarName(block, 'MEASUREMENTS');
      
      // Dispatch to appropriate measurement method (each has fixed unit: g, mm, s)
      if (measType === 'WEIGHT') {
        return `${pad}${meas} += Scale.measure_weight(${obj}, "${label}")\n`;
      } else if (measType === 'SIZE') {
        return `${pad}${meas} += Calipers.measure_size(${obj}, "${label}")\n`;
      } else if (measType === 'TIME') {
        return `${pad}${meas} += Stopwatch.measure_time(${obj}, "${label}")\n`;
      } else if (measType === 'PICTURE') {
        return `${pad}${meas} += Camera.take_picture(${obj}, "${label}")\n`;
      } else {
        return `${pad}${meas} += Scale.measure_weight(${obj}, "${label}")\n`;
      }
    }

    case 'instruction':
      return `${pad}instruction(${getValueCode(block, 'TEXT')})\n`;

    case 'manual_step':
      return `${pad}instruction(${getValueCode(block, 'TEXT')})\n`;

    case 'measure_custom': {
      const feature = getField(block, 'FEATURE').replace(/"/g, '\\"');
      const obj = getVarName(block, 'OBJECT');
      const meas = getVarName(block, 'MEASUREMENTS');
      return `${pad}${meas} += Human.judge_something(${obj}, "${feature}")\n`;
    }

    case 'fabricate_3d_print': {
      const args = [getValueCode(block, 'GEOMETRY')];
      const material = getValueCode(block, 'MATERIAL');
      if (material && material !== 'None') args.push(`material=${material}`);
      return `${pad}${getVarName(block)} = Printer.fab(${args.join(', ')})\n`;
    }
    case 'fabricate_laser_cut': {
      const args = [getValueCode(block, 'GEOMETRY')];
      const material = getValueCode(block, 'MATERIAL');
      if (material && material !== 'None') args.push(`material=${material}`);
      return `${pad}${getVarName(block)} = Laser.fab(${args.join(', ')})\n`;
    }
    case 'configure_printer': {
      const obj = getVarName(block, 'OBJECT');
      const parts: string[] = [];
      const infill = getValueCode(block, 'INFILL_PATTERN');
      const density = getValueCode(block, 'INFILL_DENSITY');
      if (infill && infill !== 'None') parts.push(`infill_pattern=${infill}`);
      if (density && density !== 'None') parts.push(`infill_density=${density}`);
      const settings = parts.length ? parts.join(', ') : 'default';
      return `${pad}instruction("Configure printer for ${obj}: ${settings}")\n`;
    }
    case 'configure_laser': {
      const obj = getVarName(block, 'OBJECT');
      const parts: string[] = [];
      const power = getValueCode(block, 'POWER');
      const speed = getValueCode(block, 'SPEED');
      if (power && power !== 'None') parts.push(`power=${power}`);
      if (speed && speed !== 'None') parts.push(`speed=${speed}`);
      const settings = parts.length ? parts.join(', ') : 'default';
      return `${pad}instruction("Configure laser for ${obj}: ${settings}")\n`;
    }

    case 'iteration_block': {
      // Generate nested for loops from factor definitions
      const factorsBlock = block.getInputTargetBlock('FACTORS');
      
      // Helper to recursively generate nested loops from define_factor blocks
      function generateFactorLoops(factorBlock: AnyBlock | null, depth: number): string {
        if (!factorBlock || factorBlock.type !== 'define_factor') {
          // Base case: no more factors, emit fabricate and measure code
          const loopIndent = INDENT.repeat(indentLevels + depth);
          let code = `${loopIndent}# 2. Fabricate\n`;
          code += getStatementCode(block, 'FABRICATE', indentLevels + depth);
          code += `${loopIndent}# 3. Measure\n`;
          code += getStatementCode(block, 'MEASURE', indentLevels + depth);
          return code;
        }
        
        const factorName = getField(factorBlock, 'NAME');
        const levels = getValueCode(factorBlock, 'LEVELS');
        const iterType = getField(factorBlock, 'ITERATION_TYPE') || 'SERIES';
        const wrapper = iterType === 'PARALLEL' ? 'Parallel' : 'Series';
        
        const loopIndent = INDENT.repeat(indentLevels + depth);
        let code = `${loopIndent}for ${factorName} in ${wrapper}(${levels}):\n`;
        
        // Check for nested factors first (higher priority)
        const nestedBlock = factorBlock.getInputTargetBlock('NESTED_FACTORS');
        if (nestedBlock && nestedBlock.type === 'define_factor') {
          code += generateFactorLoops(nestedBlock, depth + 1);
        } else {
          // Check for sibling factors
          const nextBlock = factorBlock.getNextBlock();
          if (nextBlock && nextBlock.type === 'define_factor') {
            code += generateFactorLoops(nextBlock, depth + 1);
          } else {
            // No more factors, emit the body
            const bodyIndent = INDENT.repeat(indentLevels + depth + 1);
            code += `${bodyIndent}# 2. Fabricate\n`;
            code += getStatementCode(block, 'FABRICATE', indentLevels + depth + 1);
            code += `${bodyIndent}# 3. Measure\n`;
            code += getStatementCode(block, 'MEASURE', indentLevels + depth + 1);
          }
        }
        
        return code;
      }
      
      return generateFactorLoops(factorsBlock, 0);
    }

    case 'define_factor': {
      // define_factor blocks are processed by their parent iteration_block
      // They should not generate code when visited directly
      return '';
    }
    case 'full_factorial': {
      const factorVars: string[] = [];
      let code = '';
      let child: AnyBlock | null = block.getInputTargetBlock('FACTORS');
      while (child) {
        code += blockToCode(child, indentLevels);
        if (child.type === 'define_factor') {
          factorVars.push(getField(child, 'NAME'));
        }
        child = child.getNextBlock();
      }
      code += `${pad}${getVarName(block)} = FullFactorial(${factorVars.join(', ')})\n`;
      return code;
    }
    case 'run_for_each': {
      const designVar = getVarName(block, 'DESIGN');
      const runVar = getVarName(block);
      const order = getField(block, 'ORDER');
      const body = getStatementCode(block, 'DO', indentLevels + 1);
      let iterExpr;
      switch (order) {
        case 'PARALLEL':
          iterExpr = `Parallel(list(${designVar}.runs()))`;
          break;
        case 'SERIES':
          iterExpr = `Series(list(${designVar}.runs()))`;
          break;
        case 'RANDOM':
          iterExpr = `shuffle(list(${designVar}.runs()))`;
          break;
        default:
          iterExpr = `${designVar}.runs()`;
      }
      return `${pad}for ${runVar} in ${iterExpr}:\n${body}`;
    }
    
    case 'for_each_iteration': {
      const designVar = getVarName(block, 'DESIGN');
      const iterationVar = getVarName(block);
      const order = getField(block, 'ORDER');
      const body = getStatementCode(block, 'DO', indentLevels + 1);
      let iterExpr;
      switch (order) {
        case 'PARALLEL':
          iterExpr = `Parallel(list(${designVar}.runs()))`;
          break;
        case 'SERIES':
          iterExpr = `Series(list(${designVar}.runs()))`;
          break;
        case 'RANDOM':
          iterExpr = `shuffle(list(${designVar}.runs()))`;
          break;
        default:
          iterExpr = `${designVar}.runs()`;
      }
      return `${pad}for ${iterationVar} in ${iterExpr}:\n${body}`;
    }

    case 'variables_set':
      return `${pad}${getVarName(block)} = ${getValueCode(block, 'VALUE')}\n`;

    default:
      return `${pad}# [unknown block: ${block.type}]\n`;
  }
}

const IMPORTS = `from numpy import arange
import random

import control
from control import Execute, Evaluate
from instruction import instruction
from iterators import Parallel, Series, shuffle, include_last
from measurement import BatchMeasurements, ImmediateMeasurements
from flowchart import FlowChart
from flowchart_render import render_flowchart
from decorator import fedt_experiment
# from doe import Factor, FullFactorial
from lib import *


def summarize(data):
    return "Experiment analysis complete!"


`;

const MAIN_BLOCK = `

if __name__ == "__main__":
    # render_flowchart(my_experiment)
    # control.MODE = Execute()
    # my_experiment()
    pass
`;

export function generatePython(workspace: Blockly.Workspace): string {
  const topBlocks = workspace.getTopBlocks(true);
  let body = '';
  for (const block of topBlocks) {
    body += blockToCode(block, 0);
  }
  return IMPORTS + body + MAIN_BLOCK;
}
