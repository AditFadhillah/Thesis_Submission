"""
Blockly XML to FEDT Python Code Compiler

Parses Blockly XML and generates valid FEDT Python code.
Block types and input names match the definitions in web_app/client/public/fedt_blocks.js.
"""
from typing import Optional, List, Dict, Any
import xml.etree.ElementTree as ET


class BlocklyCompiler:
    """Compiles Blockly XML to FEDT Python code"""

    def __init__(self):
        self.indent_size = 4
        self._var_types: Dict[str, str] = {}  # var name -> 'batch' | 'immediate'
        self._uses_loom_blocks: bool = False

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    def compile_xml(self, xml_string: str) -> str:
        """Convert Blockly XML to FEDT Python code."""
        try:
            root = ET.fromstring(xml_string)
            blocks = self._get_top_level_blocks(root)
            
            # Check if XML contains loom blocks
            self._uses_loom_blocks = self._contains_loom_blocks(root)

            code = self._generate_header()
            code += self._generate_experiment_function(blocks)
            return code
        except ET.ParseError as e:
            raise ValueError(f"Invalid XML: {e}")

    # ------------------------------------------------------------------
    # Top-level helpers
    # ------------------------------------------------------------------

    def _get_top_level_blocks(self, root: ET.Element) -> List[ET.Element]:
        blocks = []
        for child in root:
            if child.tag.endswith('block'):
                blocks.append(child)
        return blocks

    def _contains_loom_blocks(self, element: ET.Element) -> bool:
        """Recursively check if XML contains loom_type_selector or loom_fab blocks."""
        if element.tag.endswith('block'):
            block_type = element.get('type', '')
            if block_type in ['loom_type_selector', 'loom_fab']:
                return True
        
        for child in element:
            if self._contains_loom_blocks(child):
                return True
        
        return False

    def _generate_header(self) -> str:
        h = "# Generated FEDT Experiment Code\n\n"
        h += "from numpy import arange\n"
        h += "import random\n\n"
        h += "import control\n"
        h += "from control import Execute, Evaluate\n"
        h += "from instruction import instruction\n"
        h += "from iterators import Parallel, Series, shuffle, include_last\n"
        h += "from measurement import BatchMeasurements, ImmediateMeasurements\n"
        h += "from flowchart import FlowChart\n"
        h += "from flowchart_render import render_flowchart\n"
        h += "from decorator import fedt_experiment\n"
        h += "# from doe import Factor, FullFactorial\n"
        h += "from lib import *\n"
        
        if self._uses_loom_blocks:
            h += "from fabricate import NameableDevice\n"
            h += "\n"
            h += "# Stub loom classes for class-based iteration\n"
            h += "class SPEERLoom(FabricationDevice, metaclass=NameableDevice):\n"
            h += "    uid = 'SPEERLOOM'\n"
            h += "    @staticmethod\n"
            h += "    def fab(pattern):\n"
            h += "        instruction('weave pattern on SPEERLoom')\n"
            h += "        return fabricate({'geometry': pattern})\n"
            h += "\n"
            h += "class Jacq3GLoom(FabricationDevice, metaclass=NameableDevice):\n"
            h += "    uid = 'JACQ3GLOOM'\n"
            h += "    @staticmethod\n"
            h += "    def fab(pattern):\n"
            h += "        instruction('weave pattern on Jacq3GLoom')\n"
            h += "        return fabricate({'geometry': pattern})\n"
            h += "\n"
            h += "class AlbaughLoom(FabricationDevice, metaclass=NameableDevice):\n"
            h += "    uid = 'ALBAUGHLOOM'\n"
            h += "    @staticmethod\n"
            h += "    def fab(pattern):\n"
            h += "        instruction('weave pattern on AlbaughLoom')\n"
            h += "        return fabricate({'geometry': pattern})\n"
            h += "\n"
            h += "class AshfordLoom(FabricationDevice, metaclass=NameableDevice):\n"
            h += "    uid = 'ASHFORDLOOM'\n"
            h += "    @staticmethod\n"
            h += "    def fab(pattern):\n"
            h += "        instruction('weave pattern on AshfordLoom')\n"
            h += "        return fabricate({'geometry': pattern})\n"
            h += "\n"
            h += "class TC2Loom(FabricationDevice, metaclass=NameableDevice):\n"
            h += "    uid = 'TC2LOOM'\n"
            h += "    @staticmethod\n"
            h += "    def fab(pattern):\n"
            h += "        instruction('weave pattern on TC2Loom')\n"
            h += "        return fabricate({'geometry': pattern})\n"
            h += "\n"
        
        h += "\n"
        h += "def summarize(data):\n"
        h += "    \"\"\"Display experiment results.\"\"\"\n"
        h += "    return data\n"
        h += "\n"
        return h

    def _generate_experiment_function(self, blocks: List[ET.Element]) -> str:
        experiment_name = "my_experiment"
        body_blocks: List[ET.Element] = []

        for block in blocks:
            if block.get('type') == 'fedt_experiment':
                name = self._get_field_value(block, 'NAME', 'my_experiment')
                if name:
                    experiment_name = name
                # Extract child blocks from the BODY statement
                for child in block:
                    if child.tag.endswith('statement') and child.get('name') == 'BODY':
                        for sub in child:
                            if sub.tag.endswith('block'):
                                body_blocks.append(sub)
                        break
            else:
                body_blocks.append(block)

        code = "@fedt_experiment\n"
        code += f"def {experiment_name}():\n"

        body_code = ""
        for blk in body_blocks:
            body_code += self._generate_block_sequence(blk, indent=1)

        if not body_code.strip():
            body_code = "    pass\n"

        code += body_code
        code += "\n\n"
        code += "if __name__ == '__main__':\n"
        code += f"    render_flowchart({experiment_name}, pdf=False)\n"
        code += f"    # control.MODE = Execute()\n"
        code += f"    # {experiment_name}()\n"
        return code

    # ------------------------------------------------------------------
    # Block sequence (follows <next> chains)
    # ------------------------------------------------------------------

    def _generate_block_sequence(self, block: ET.Element, indent: int) -> str:
        code = ""
        current = block
        while current is not None:
            code += self._generate_block_code(current, indent)
            # Follow <next> link
            nxt = None
            for child in current:
                if child.tag.endswith('next'):
                    for sub in child:
                        if sub.tag.endswith('block'):
                            nxt = sub
                            break
                    break
            current = nxt
        return code

    # ------------------------------------------------------------------
    # Statement-level block dispatch
    # ------------------------------------------------------------------

    def _generate_block_code(self, block: ET.Element, indent: int) -> str:
        bt = block.get('type', '')
        pad = ' ' * (indent * self.indent_size)

        # --- Loops ------------------------------------------------
        if bt in ('parallel_loop', 'fedt_parallel'):
            return self._gen_parallel(block, indent)
        if bt in ('series_loop', 'fedt_series'):
            return self._gen_series(block, indent)
        if bt in ('while_loop', 'fedt_while'):
            return self._gen_while(block, indent)
        if bt == 'controls_if':
            return self._gen_if(block, indent)

        # --- DOE --------------------------------------------------
        if bt == 'define_factor':
            return self._gen_define_factor(block, indent)
        if bt == 'full_factorial':
            return self._gen_full_factorial(block, indent)
        if bt in ('run_for_each', 'for_each_iteration'):
            return self._gen_run_for_each(block, indent)

        # --- Fabrication ------------------------------------------
        if bt in ('laser_fab', 'fedt_laser_cut'):
            return self._gen_laser_fab(block, indent)
        if bt in ('printer_fab', 'fedt_printer_fab'):
            return self._gen_printer_fab(block, indent)
        if bt == 'knitting_machine_knit':
            return self._gen_knitting_machine_knit(block, indent)
        if bt == 'loom_fab':
            return self._gen_loom_fab(block, indent)
        if bt in ('human_post_process', 'fedt_human_post_process'):
            return self._gen_human_post_process(block, indent)
        if bt == 'human_confirm':
            return self._gen_human_confirm(block, indent)
        if bt == 'human_judge':
            return self._gen_human_judge(block, indent)

        # --- Facade blocks (human-centered) -----------------------
        if bt == 'iteration_block':
            return self._gen_iteration_block(block, indent)
        if bt == 'fabricate_3d_print':
            return self._gen_fabricate_3d_print(block, indent)
        if bt == 'fabricate_laser_cut':
            return self._gen_fabricate_laser_cut(block, indent)
        if bt == 'configure_printer':
            return self._gen_configure_printer(block, indent)
        if bt == 'configure_laser':
            return self._gen_configure_laser(block, indent)
        if bt == 'manual_step':
            return self._gen_manual_step(block, indent)

        # --- Measurements -----------------------------------------
        if bt in ('batch_measurements', 'fedt_batch_measurements'):
            return self._gen_batch_measurements(block, indent)
        if bt in ('immediate_measurements', 'fedt_immediate_measurements'):
            return self._gen_immediate_measurements(block, indent)
        if bt in ('measure_weight', 'fedt_scale_weight', 'fedt_add_measurement'):
            return self._gen_measure_weight(block, indent)
        if bt in ('measure_size', 'fedt_calipers_size'):
            return self._gen_measure_size(block, indent)
        if bt == 'measure_time':
            return self._gen_measure_time(block, indent)
        if bt == 'measure_angle':
            return self._gen_measure_angle(block, indent)
        if bt == 'measure_truefalse':
            return self._gen_measure_truefalse(block, indent)
        if bt == 'measure_pressure':
            return self._gen_measure_pressure(block, indent)
        if bt in ('take_picture', 'fedt_camera_take_picture'):
            return self._gen_take_picture(block, indent)
        if bt == 'measure_airflow':
            return self._gen_measure_airflow(block, indent)
        if bt == 'measure_resistance':
            return self._gen_measure_resistance(block, indent)
        if bt == 'observe_outcome':
            return self._gen_observe_outcome(block, indent)
        if bt == 'measure_custom':
            return self._gen_measure_custom(block, indent)

        # --- Instruction / summarize ------------------------------
        if bt in ('instruction', 'fedt_instruction'):
            # Check if TEXT is provided as a VALUE input (for dynamic text with text_join)
            text_block = self._get_value_block(block, 'TEXT')
            if text_block is not None:
                text_expr = self._value_expr(text_block)
                return f'{pad}instruction({text_expr})\n'
            else:
                # Fall back to FIELD value
                text = self._get_field_value(block, 'TEXT', 'Step description')
                return f'{pad}instruction("{self._esc(text)}")\n'
        if bt in ('summarize_function', 'fedt_summarize'):
            data = self._get_input_value(block, 'DATA', 'results')
            vtype = self._var_types.get(data)
            if vtype == 'immediate':
                return f"{pad}summarize({data}.dump_to_csv())\n"
            elif vtype == 'batch':
                return f"{pad}summarize({data}.get_all_data())\n"
            return f"{pad}summarize({data})\n"

        # --- Variables --------------------------------------------
        if bt in ('variables_set', 'fedt_variable_set'):
            return self._gen_variable_set(block, indent)
        # variables_get appearing as a statement (rare but possible)
        if bt in ('variables_get', 'fedt_variable_get'):
            var = self._get_var_name(block)
            return f"{pad}{var}\n"
        
        # --- Control flow (if/else, assign) -----------------------
        if bt == 'assign_variable':
            var = self._get_var_name(block)
            val = self._get_input_value(block, 'VALUE', 'None')
            return f"{pad}{var} = {val}\n"
        
        if bt == 'if_else':
            cond = self._get_input_value(block, 'CONDITION', 'False')
            code = f"{pad}if {cond}:\n"
            if_block = self._get_statement_block(block, 'IF_DO')
            if if_block:
                code += self._generate_block_sequence(if_block, indent + 1)
            else:
                code += f"{pad}    pass\n"
            
            else_block = self._get_statement_block(block, 'ELSE_DO')
            if else_block:
                code += f"{pad}else:\n"
                code += self._generate_block_sequence(else_block, indent + 1)
            return code

        # --- Fallback ---------------------------------------------
        return f"{pad}# Unknown block type: {bt}\n"

    # ------------------------------------------------------------------
    # Value-expression dispatch (for inputs connected to value sockets)
    # ------------------------------------------------------------------

    def _value_expr(self, block: ET.Element) -> str:
        """Return a Python expression string for a value-producing block."""
        if block is None:
            return 'None'
        bt = block.get('type', '')

        # --- Builtin Blockly blocks ---
        if bt == 'math_number':
            return self._get_field_value(block, 'NUM', '0')
        if bt == 'text':
            return f'"{self._esc(self._get_field_value(block, "TEXT", ""))}"'
        if bt == 'text_join':
            # Join multiple text items with string concatenation
            items = []
            for i in range(100):  # practical upper limit
                val = self._get_value_block(block, f'ADD{i}')
                if val is None:
                    break
                expr = self._value_expr(val)
                # Wrap in str() to ensure it's a string
                items.append(f'str({expr})')
            if not items:
                return '""'
            # Join with + operator
            return f"({' + '.join(items)})"
        if bt == 'logic_boolean':
            return 'True' if self._get_field_value(block, 'BOOL', 'TRUE') == 'TRUE' else 'False'
        if bt in ('variables_get', 'fedt_variable_get'):
            return self._get_var_name(block)
        if bt == 'lists_create_with':
            items = []
            for i in range(100):  # practical upper limit
                val = self._get_value_block(block, f'ADD{i}')
                if val is None:
                    break
                items.append(self._value_expr(val))
            return f"[{', '.join(items)}]"
        if bt == 'lists_create_empty':
            return '[]'
        if bt == 'logic_compare':
            ops = {'EQ': '==', 'NEQ': '!=', 'LT': '<', 'LTE': '<=', 'GT': '>', 'GTE': '>='}
            op = ops.get(self._get_field_value(block, 'OP', 'EQ'), '==')
            return f"({self._get_input_value(block, 'A', 'None')} {op} {self._get_input_value(block, 'B', 'None')})"
        if bt == 'logic_operation':
            op = 'and' if self._get_field_value(block, 'OP', 'AND') == 'AND' else 'or'
            return f"({self._get_input_value(block, 'A', 'None')} {op} {self._get_input_value(block, 'B', 'None')})"
        if bt == 'math_arithmetic':
            ops = {'ADD': '+', 'MINUS': '-', 'MULTIPLY': '*', 'DIVIDE': '/', 'POWER': '**'}
            op = ops.get(self._get_field_value(block, 'OP', 'ADD'), '+')
            return f"({self._get_input_value(block, 'A', '0')} {op} {self._get_input_value(block, 'B', '0')})"
        if bt == 'logic_negate':
            return f"not {self._get_input_value(block, 'BOOL', 'True')}"

        # --- DOE value ---
        if bt == 'get_factor_value':
            run_var = self._get_var_name(block, default='run')
            # get_factor_value uses RUN_VAR field for the run variable
            for child in block:
                if child.tag.endswith('field') and child.get('name') == 'RUN_VAR':
                    # This is a variable field, get the text
                    if child.text:
                        run_var = child.text
                    break
            factor_name = self._get_field_value(block, 'FACTOR_NAME', 'factor')
            return f'{run_var}["{self._esc(factor_name)}"]'

        # --- Range / arange ---
        if bt == 'range_block':
            start = self._get_input_value(block, 'START', '0')
            end = self._get_input_value(block, 'END', '0')
            return f"range({start}, {end})"
        if bt == 'arange_block':
            start = self._get_input_value(block, 'START', '0')
            end = self._get_input_value(block, 'END', '0')
            step = self._get_input_value(block, 'STEP', '1')
            return f"arange({start}, {end}+include_last, {step})"
        
        # --- List operations ---
        if bt == 'shuffle_block':
            lst = self._get_input_value(block, 'LIST', '[]')
            return f"shuffle(list({lst}))"
        if bt == 'random_choice':
            lst = self._get_input_value(block, 'LIST', '[]')
            return f"random.choice({lst})"
        if bt == 'list_multiply':
            lst = self._get_input_value(block, 'LIST', '[]')
            count = self._get_input_value(block, 'COUNT', '1')
            return f"{lst} * {count}"
        if bt == 'list_concatenate':
            list1 = self._get_input_value(block, 'LIST1', '[]')
            list2 = self._get_input_value(block, 'LIST2', '[]')
            return f"{list1} + {list2}"
        if bt == 'enumerate_block':
            lst = self._get_input_value(block, 'LIST', '[]')
            return f"enumerate({lst})"
        if bt == 'list_get_index':
            lst = self._get_input_value(block, 'LIST', '[]')
            idx = self._get_input_value(block, 'INDEX', '0')
            return f"{lst}[{idx}]"
        
        # --- Comparison ---
        if bt == 'comparison':
            a = self._get_input_value(block, 'A', 'None')
            b = self._get_input_value(block, 'B', 'None')
            op = self._get_field_value(block, 'OP', '==')
            return f"{a} {op} {b}"

        # --- Geometry ---
        if bt in ('geometry_file', 'fedt_geometry_file'):
            fn = self._get_field_value(block, 'FILENAME', 'file.stl')
            # Prepend 'uploaded/' for user-uploaded geometry files
            # Only if filename doesn't already contain a path separator
            if '/' not in fn and '\\' not in fn:
                fn = f'uploaded/{fn}'
            return f'GeometryFile("{self._esc(fn)}")'
        if bt == 'geometry_file_dynamic':
            fn_expr = self._get_input_value(block, 'FILENAME', '"file.stl"')
            # For dynamic filenames, wrap in GeometryFile() call
            # The filename might be a variable, so we need to handle path prefix at runtime
            return f'GeometryFile("uploaded/" + {fn_expr} if "/" not in {fn_expr} else {fn_expr})'
        if bt == 'loom_type_selector':
            loom = self._get_field_value(block, 'LOOM_TYPE', 'SPEERLoom')
            return loom
        if bt == 'stl_cube':
            l = self._get_input_value(block, 'LENGTH', '10')
            w = self._get_input_value(block, 'WIDTH', '10')
            h = self._get_input_value(block, 'HEIGHT', '10')
            return f"StlEditor.cube(({l}, {w}, {h}))"
        if bt == 'stl_rotate':
            geom = self._get_input_value(block, 'GEOMETRY', 'GeometryFile("file.stl")')
            angle = self._get_input_value(block, 'ANGLE', '0')
            return f"StlEditor.rotate({geom}, {angle})"
        if bt in ('svg_editor', 'fedt_svg_editor'):
            func = self._get_input_value(block, 'FUNCTION', 'draw_custom')
            vars_ = self._get_input_value(block, 'VARS', '{}')
            return f"SvgEditor.build_geometry({func}, CAD_vars={vars_})"
        if bt == 'create_rectangle':
            w = self._get_input_value(block, 'WIDTH', '50')
            h = self._get_input_value(block, 'HEIGHT', '20')
            return f"SvgEditor.build_geometry(SvgEditor.draw_rectangle, CAD_vars={{'width': {w}, 'height': {h}}})"
        if bt == 'create_circle':
            r = self._get_input_value(block, 'RADIUS', '10')
            return f"SvgEditor.build_geometry(SvgEditor.draw_circle, CAD_vars={{'radius': {r}}})"
        
        if bt == 'svg_editor_design':
            filename = self._get_field_value(block, 'FILENAME', 'design.svg')
            return f'SvgEditor.design(vars={{}})'  # Simplified - vars would need more complex handling

        # --- Fabrication as value (used inside variables_set VALUE) ---
        if bt in ('laser_fab', 'fedt_laser_cut'):
            return self._laser_fab_expr(block)
        if bt in ('printer_fab', 'fedt_printer_fab'):
            return self._printer_fab_expr(block)
        if bt in ('human_post_process', 'fedt_human_post_process'):
            obj = self._get_input_value(block, 'OBJECT', 'object')
            instr = self._get_field_value(block, 'INSTRUCTION', 'process')
            return f'Human.post_process({obj}, "{self._esc(instr)}")'

        # --- Measurement expressions ---
        if bt in ('batch_measurements', 'fedt_batch_measurements'):
            return "BatchMeasurements.empty()"
        if bt in ('immediate_measurements', 'fedt_immediate_measurements'):
            return "ImmediateMeasurements.empty()"
        if bt in ('measure_weight', 'fedt_scale_weight'):
            obj = self._get_input_value(block, 'OBJECT', 'obj')
            label = self._get_field_value(block, 'LABEL', '')
            if label:
                return f'Scale.measure_weight({obj}, "{self._esc(label)}")'
            return f"Scale.measure_weight({obj})"
        if bt in ('measure_size', 'fedt_calipers_size'):
            obj = self._get_input_value(block, 'OBJECT', 'obj')
            dim = self._get_field_value(block, 'DIMENSION', 'length_mm')
            return f'Calipers.measure_size({obj}, "{self._esc(dim)}")'
        if bt == 'measure_time':
            obj = self._get_input_value(block, 'OBJECT', 'obj')
            label = self._get_field_value(block, 'LABEL', 'duration_seconds')
            return f'Stopwatch.measure_time({obj}, "{self._esc(label)}")'
        if bt in ('take_picture', 'fedt_camera_take_picture'):
            obj = self._get_input_value(block, 'OBJECT', 'obj')
            label = self._get_field_value(block, 'LABEL', 'photo')
            return f'Camera.take_picture({obj}, "{self._esc(label)}")'

        # --- Boolean / not / metadata (legacy) ---
        if bt in ('fedt_not',):
            return f"not {self._get_input_value(block, 'BOOL', 'True')}"
        if bt in ('fedt_get_metadata',):
            obj = self._get_input_value(block, 'OBJECT', 'object')
            key = self._get_field_value(block, 'KEY', 'key')
            return f'{obj}.metadata["{self._esc(key)}"]'
        if bt in ('fedt_boolean',):
            return self._get_field_value(block, 'BOOL', 'True')
        if bt in ('fedt_human_is_reasonable',):
            obj = self._get_input_value(block, 'OBJECT', 'object')
            return f"Human.is_reasonable({obj})"

        return f'"[unknown: {bt}]"'

    # ------------------------------------------------------------------
    # Statement handlers
    # ------------------------------------------------------------------

    def _gen_parallel(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        var = self._get_var_name(block)
        list_expr = self._get_input_value(block, 'LIST',
                     self._get_field_value(block, 'VALUES', "['a', 'b']"))
        code = f"{pad}for {var} in Parallel({list_expr}):\n"
        code += self._get_statement_code(block, 'DO', indent + 1)
        return code

    def _gen_series(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        var = self._get_var_name(block)
        list_expr = self._get_input_value(block, 'LIST',
                     self._get_field_value(block, 'VALUES', "[1, 2, 3]"))
        code = f"{pad}for {var} in Series({list_expr}):\n"
        code += self._get_statement_code(block, 'DO', indent + 1)
        return code

    def _gen_while(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        cond = self._get_input_value(block, 'CONDITION', 'True')
        code = f"{pad}while {cond}:\n"
        code += self._get_statement_code(block, 'DO', indent + 1)
        return code

    def _gen_if(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        code = ""
        n = 0
        while True:
            cond_block = self._get_value_block(block, f'IF{n}')
            if cond_block is None and n > 0:
                break
            cond = self._value_expr(cond_block) if cond_block else 'True'
            keyword = 'if' if n == 0 else 'elif'
            code += f"{pad}{keyword} {cond}:\n"
            code += self._get_statement_code(block, f'DO{n}', indent + 1)
            n += 1
            if n > 20:
                break
        # Check for ELSE
        else_block = self._get_statement_block(block, 'ELSE')
        if else_block is not None:
            code += f"{pad}else:\n"
            code += self._get_statement_code(block, 'ELSE', indent + 1)
        return code

    # ------------------------------------------------------------------
    # DOE handlers
    # ------------------------------------------------------------------

    def _gen_define_factor(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        name = self._get_field_value(block, 'NAME', 'factor')
        levels = self._get_input_value(block, 'LEVELS', '[]')
        return f'{pad}{name} = Factor("{self._esc(name)}", {levels})\n'

    def _gen_full_factorial(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        var = self._get_var_name(block, default='design')
        code = ""
        factor_vars: list[str] = []
        # Walk the FACTORS statement chain, generating each define_factor
        first = self._get_statement_block(block, 'FACTORS')
        current = first
        while current is not None:
            code += self._generate_block_code(current, indent)
            if current.get('type') == 'define_factor':
                factor_vars.append(self._get_field_value(current, 'NAME', 'factor'))
            # Follow <next>
            nxt = None
            for child in current:
                if child.tag.endswith('next'):
                    for sub in child:
                        if sub.tag.endswith('block'):
                            nxt = sub
                            break
                    break
            current = nxt
        code += f"{pad}{var} = FullFactorial({', '.join(factor_vars)})\n"
        return code

    def _gen_run_for_each(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        run_var = self._get_var_name(block, default='run')
        design_var = self._get_field_value(block, 'DESIGN', 'design')
        # DESIGN is a variable field — need to resolve it
        for child in block:
            if child.tag.endswith('field') and child.get('name') == 'DESIGN':
                if child.text:
                    design_var = child.text
                break
        order = self._get_field_value(block, 'ORDER', 'PARALLEL')
        if order == 'PARALLEL':
            iter_expr = f"Parallel(list({design_var}.runs()))"
        elif order == 'SERIES':
            iter_expr = f"Series(list({design_var}.runs()))"
        elif order == 'RANDOM':
            iter_expr = f"shuffle(list({design_var}.runs()))"
        else:
            iter_expr = f"{design_var}.runs()"
        code = f"{pad}for {run_var} in {iter_expr}:\n"
        code += self._get_statement_code(block, 'DO', indent + 1)
        return code

    def _gen_laser_fab(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        var = self._get_var_name(block)
        expr = self._laser_fab_expr(block)
        return f"{pad}{var} = {expr}\n"

    def _laser_fab_expr(self, block: ET.Element) -> str:
        geom = self._get_input_value(block, 'GEOMETRY', 'GeometryFile("rectangle.svg")')
        args = [geom]
        material = self._get_input_value(block, 'MATERIAL', 'None')
        coating = self._get_input_value(block, 'COATING', 'None')
        focal_height = self._get_input_value(block, 'FOCAL_HEIGHT', 'None')
        power = self._get_input_value(block, 'POWER', 'None')
        speed = self._get_input_value(block, 'SPEED', 'None')
        if material and material != 'None':
            args.append(f'material={material}')
        if coating and coating != 'None':
            args.append(f'coating={coating}')
        if focal_height and focal_height != 'None':
            args.append(f'focal_height_mm={focal_height}')
        if power and power != 'None':
            args.append(f'power={power}')
        if speed and speed != 'None':
            args.append(f'speed={speed}')
        return f"Laser.fab({', '.join(args)})"

    def _gen_printer_fab(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        var = self._get_var_name(block)
        expr = self._printer_fab_expr(block)
        return f"{pad}{var} = {expr}\n"

    def _printer_fab_expr(self, block: ET.Element) -> str:
        geom = self._get_input_value(block, 'GEOMETRY', 'GeometryFile("cube.stl")')
        args = [geom]
        material = self._get_input_value(block, 'MATERIAL', 'None')
        infill = self._get_input_value(block, 'INFILL_PATTERN', 'None')
        density = self._get_input_value(block, 'INFILL_DENSITY', 'None')
        if material and material != 'None':
            args.append(f'material={material}')
        if infill and infill != 'None':
            args.append(f'infill_pattern={infill}')
        if density and density != 'None':
            args.append(f'infill_density={density}')
        return f"Printer.fab({', '.join(args)})"

    def _gen_human_post_process(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        var = self._get_var_name(block)
        obj = self._get_input_value(block, 'OBJECT', 'object')
        instr = self._get_input_value(block, 'INSTRUCTION', '"process"')
        # Don't use Human.post_process() because it accumulates metadata via updateVersion,
        # which clutters the design table with concatenated instructions and version lists.
        # Instead, call instruction() directly and keep the object reference unchanged.
        code = f'{pad}instruction({instr})\n'
        code += f'{pad}{var} = {obj}\n'
        return code

    def _gen_knitting_machine_knit(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        var = self._get_var_name(block)
        geom = self._get_input_value(block, 'GEOMETRY', 'GeometryFile("pattern.knit")')
        return f'{pad}{var} = KnittingMachine.knit({geom})\n'

    def _gen_loom_fab(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        var = self._get_var_name(block)
        loom_type = self._get_input_value(block, 'LOOM_TYPE', 'SPEERLoom')
        geom = self._get_input_value(block, 'GEOMETRY', 'GeometryFile("pattern.csv")')
        return f'{pad}{var} = {loom_type}.fab({geom})\n'

    def _gen_human_confirm(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        var = self._get_var_name(block, default='satisfied')
        question = self._get_input_value(block, 'QUESTION', '"are you satisfied?"')
        # Generate code that prompts user and sets variable to True/False
        return f'{pad}{var} = (Human.do_and_respond("user confirmation", {question} + " [y/n]?") == \'y\')\n'

    def _gen_human_judge(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        obj = self._get_input_value(block, 'OBJECT', 'None')
        aspect = self._get_input_value(block, 'ASPECT', '"whole object"')
        meas = self._get_field_value(block, 'MEASUREMENTS', 'measurements')
        return f'{pad}{meas} += Human.judge_something({obj}, {aspect})\n'

    def _gen_batch_measurements(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        var = self._get_var_name(block, default='measurements')
        self._var_types[var] = 'batch'
        return f"{pad}{var} = BatchMeasurements.empty()\n"

    def _gen_immediate_measurements(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        var = self._get_var_name(block, default='measurements')
        self._var_types[var] = 'immediate'
        return f"{pad}{var} = ImmediateMeasurements.empty()\n"

    def _gen_measure_weight(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        meas = self._get_field_value(block, 'MEASUREMENTS',
                self._get_field_value(block, 'VAR', 'measurements'))
        obj = self._get_field_value(block, 'OBJECT', 'obj')
        label = self._get_field_value(block, 'LABEL', '')
        if label:
            return f'{pad}{meas} += Scale.measure_weight({obj}, "{self._esc(label)}")\n'
        return f"{pad}{meas} += Scale.measure_weight({obj})\n"

    def _gen_measure_size(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        meas = self._get_field_value(block, 'MEASUREMENTS',
                self._get_field_value(block, 'VAR', 'measurements'))
        obj = self._get_field_value(block, 'OBJECT', 'obj')
        dim = self._get_field_value(block, 'DIMENSION', 'length_mm')
        return f'{pad}{meas} += Calipers.measure_size({obj}, "{self._esc(dim)}")\n'

    def _gen_measure_time(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        meas = self._get_field_value(block, 'MEASUREMENTS',
                self._get_field_value(block, 'VAR', 'measurements'))
        obj = self._get_field_value(block, 'OBJECT', 'obj')
        label = self._get_field_value(block, 'LABEL', 'duration_seconds')
        return f'{pad}{meas} += Stopwatch.measure_time({obj}, "{self._esc(label)}")\n'

    def _gen_observe_outcome(self, block: ET.Element, indent: int) -> str:
        """Human-centered vocabulary for measurement - dispatches to appropriate FEDT method based on type"""
        pad = ' ' * (indent * self.indent_size)
        meas = self._get_field_value(block, 'MEASUREMENTS', 'measurements')
        obj = self._get_field_value(block, 'OBJECT', 'sample')
        label = self._get_field_value(block, 'LABEL', 'outcome')
        meas_type = self._get_field_value(block, 'TYPE', 'WEIGHT')
        
        # Dispatch to appropriate measurement method (each has its own fixed unit: g, mm, s)
        if meas_type == 'WEIGHT':
            return f'{pad}{meas} += Scale.measure_weight({obj}, "{self._esc(label)}")\n'
        elif meas_type == 'SIZE':
            return f'{pad}{meas} += Calipers.measure_size({obj}, "{self._esc(label)}")\n'
        elif meas_type == 'TIME':
            return f'{pad}{meas} += Stopwatch.measure_time({obj}, "{self._esc(label)}")\n'
        elif meas_type == 'PICTURE':
            return f'{pad}{meas} += Camera.take_picture({obj}, "{self._esc(label)}")\n'
        else:
            return f'{pad}{meas} += Scale.measure_weight({obj}, "{self._esc(label)}")\n'

    def _gen_measure_custom(self, block: ET.Element, indent: int) -> str:
        """Universal custom measurement block - user can define any feature to measure"""
        pad = ' ' * (indent * self.indent_size)
        meas = self._get_field_value(block, 'MEASUREMENTS', 'measurements')
        obj = self._get_field_value(block, 'OBJECT', 'sample')
        feature = self._get_field_value(block, 'FEATURE', 'quality')
        return f'{pad}{meas} += Human.judge_something({obj}, "{self._esc(feature)}")\n'

    def _gen_take_picture(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        meas = self._get_field_value(block, 'MEASUREMENTS',
                self._get_field_value(block, 'VAR', 'measurements'))
        obj = self._get_field_value(block, 'OBJECT', 'obj')
        label = self._get_field_value(block, 'LABEL', 'photo')
        return f'{pad}{meas} += Camera.take_picture({obj}, "{self._esc(label)}")\n'  

    def _gen_measure_airflow(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        meas = self._get_field_value(block, 'MEASUREMENTS',
                self._get_field_value(block, 'VAR', 'measurements'))
        obj = self._get_field_value(block, 'OBJECT', 'obj')
        label = self._get_input_value(block, 'LABEL', '"output outlet"')
        return f'{pad}{meas} += Anemometer.measure_airflow({obj}, {label})\n'

    def _gen_measure_resistance(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        meas = self._get_field_value(block, 'MEASUREMENTS',
                self._get_field_value(block, 'VAR', 'measurements'))
        obj = self._get_field_value(block, 'OBJECT', 'obj')
        return f'{pad}{meas} += Multimeter.measure_resistance({obj})\n'

    def _gen_measure_angle(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        meas = self._get_field_value(block, 'MEASUREMENTS',
                self._get_field_value(block, 'VAR', 'measurements'))
        obj = self._get_field_value(block, 'OBJECT', 'obj')
        label = self._get_field_value(block, 'LABEL', 'angle')
        return f'{pad}{meas} += Protractor.measure_angle({obj}, "{self._esc(label)}")\n'

    def _gen_measure_truefalse(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        meas = self._get_field_value(block, 'MEASUREMENTS',
                self._get_field_value(block, 'VAR', 'measurements'))
        obj = self._get_field_value(block, 'OBJECT', 'obj')
        label = self._get_field_value(block, 'LABEL', 'condition')
        # Use decide_truefalse static method which returns BatchMeasurements
        return f'{pad}{meas} += TrueFalser.decide_truefalse({obj}, "{self._esc(label)}")\n'

    def _gen_measure_pressure(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        meas = self._get_field_value(block, 'MEASUREMENTS',
                self._get_field_value(block, 'VAR', 'measurements'))
        obj = self._get_field_value(block, 'OBJECT', 'obj')
        label = self._get_field_value(block, 'LABEL', 'pressure_psi')
        return f'{pad}{meas} += PressureSensor.measure_pressure({obj}, "{self._esc(label)}")\n'

    # --- Facade block generators (human-centered) -----------------

    def _has_nested_factors(self, factor_block: ET.Element) -> bool:
        """Check if a define_factor block has nested factors."""
        return self._get_statement_block(factor_block, 'NESTED_FACTORS') is not None

    def _gen_nested_factor_loops(self, factor_block: ET.Element, indent: int, 
                                   iteration_block: ET.Element) -> str:
        """Recursively generate nested loops from nested factor definitions."""
        pad = ' ' * (indent * self.indent_size)
        
        # Get factor details
        factor_name = self._get_field_value(factor_block, 'NAME', 'factor')
        levels = self._get_input_value(factor_block, 'LEVELS', '[]')
        iteration_type = self._get_field_value(factor_block, 'ITERATION_TYPE', 'PARALLEL')
        
        # Generate loop start
        if iteration_type == 'PARALLEL':
            code = f"{pad}for {factor_name} in Parallel({levels}):\n"
        else:  # SERIES
            code = f"{pad}for {factor_name} in Series({levels}):\n"
        
        # Check for nested factors
        nested_first = self._get_statement_block(factor_block, 'NESTED_FACTORS')
        
        if nested_first is not None:
            # Has nested factors - recursively generate inner loops
            code += self._gen_nested_factor_loops(nested_first, indent + 1, iteration_block)
            
            # Handle sibling nested factors (next chain)
            current = nested_first
            nxt = None
            for child in current:
                if child.tag.endswith('next'):
                    for sub in child:
                        if sub.tag.endswith('block'):
                            nxt = sub
                            break
                    break
            
            while nxt is not None:
                code += self._gen_nested_factor_loops(nxt, indent + 1, iteration_block)
                # Follow next chain
                current = nxt
                nxt = None
                for child in current:
                    if child.tag.endswith('next'):
                        for sub in child:
                            if sub.tag.endswith('block'):
                                nxt = sub
                                break
                        break
        else:
            # No nested factors - this is the innermost level
            # Generate fabricate and measure code at the correct indentation
            code += f"{pad}    # 2. Fabricate\n"
            code += self._get_statement_code(iteration_block, 'FABRICATE', indent + 1)
            code += f"{pad}    # 3. Measure\n"
            code += self._get_statement_code(iteration_block, 'MEASURE', indent + 1)
        
        return code

    def _gen_iteration_block(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        
        # Check if we have nested factors
        first_factor = self._get_statement_block(block, 'FACTORS')
        
        if first_factor is None:
            # No factors defined - just output structure comments
            code = f"{pad}# 1. Define Factors\n"
            code += f"{pad}# (no factors defined)\n"
            code += f"{pad}# 2. Fabricate\n"
            code += self._get_statement_code(block, 'FABRICATE', indent)
            code += f"{pad}# 3. Measure\n"
            code += self._get_statement_code(block, 'MEASURE', indent)
            return code
        
        # Check if first factor is full_factorial (backward compatibility)
        if first_factor.get('type') == 'full_factorial':
            # Old pattern - still supported
            design_var = self._get_field_value(first_factor, 'VAR', 'design')
            code = ''
            code += self._get_statement_code(block, 'FACTORS', indent)
            code += f"{pad}for iteration in Parallel(list({design_var}.runs())):\n"
            code += f"{pad}    # 2. Fabricate\n"
            code += self._get_statement_code(block, 'FABRICATE', indent + 1)
            code += f"{pad}    # 3. Measure\n"
            code += self._get_statement_code(block, 'MEASURE', indent + 1)
            return code
        
        # Using nested factor structure
        code = f"{pad}# 1. Define Factors and Structure\n"
        
        # Generate nested loops from factor hierarchy
        code += self._gen_nested_factor_loops(first_factor, indent, block)
        
        # Handle sibling factors at top level (next chain)
        current = first_factor
        nxt = None
        for child in current:
            if child.tag.endswith('next'):
                for sub in child:
                    if sub.tag.endswith('block'):
                        nxt = sub
                        break
                break
        
        while nxt is not None and nxt.get('type') == 'define_factor':
            code += self._gen_nested_factor_loops(nxt, indent, block)
            # Follow next chain
            current = nxt
            nxt = None
            for child in current:
                if child.tag.endswith('next'):
                    for sub in child:
                        if sub.tag.endswith('block'):
                            nxt = sub
                            break
                    break
        
        return code

    def _gen_fabricate_3d_print(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        var = self._get_var_name(block)
        geom = self._get_input_value(block, 'GEOMETRY', 'GeometryFile("cube.stl")')
        args = [geom]
        material = self._get_input_value(block, 'MATERIAL', 'None')
        if material and material != 'None':
            args.append(f'material={material}')
        return f"{pad}{var} = Printer.fab({', '.join(args)})\n"

    def _gen_fabricate_laser_cut(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        var = self._get_var_name(block)
        geom = self._get_input_value(block, 'GEOMETRY', 'GeometryFile("rectangle.svg")')
        args = [geom]
        material = self._get_input_value(block, 'MATERIAL', 'None')
        if material and material != 'None':
            args.append(f'material={material}')
        return f"{pad}{var} = Laser.fab({', '.join(args)})\n"

    def _gen_configure_printer(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        obj = self._get_field_value(block, 'OBJECT', 'sample')
        infill = self._get_input_value(block, 'INFILL_PATTERN', 'None')
        density = self._get_input_value(block, 'INFILL_DENSITY', 'None')
        parts = []
        if infill and infill != 'None':
            parts.append(f'infill_pattern={infill}')
        if density and density != 'None':
            parts.append(f'infill_density={density}')
        settings = ', '.join(parts) if parts else 'default'
        return f'{pad}instruction("Configure printer for {obj}: {self._esc(settings)}")\n'

    def _gen_configure_laser(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        obj = self._get_field_value(block, 'OBJECT', 'sample')
        power = self._get_input_value(block, 'POWER', 'None')
        speed = self._get_input_value(block, 'SPEED', 'None')
        parts = []
        if power and power != 'None':
            parts.append(f'power={power}')
        if speed and speed != 'None':
            parts.append(f'speed={speed}')
        settings = ', '.join(parts) if parts else 'default'
        return f'{pad}instruction("Configure laser for {obj}: {self._esc(settings)}")\n'

    def _gen_manual_step(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        text = self._get_field_value(block, 'TEXT', 'Step description')
        return f'{pad}instruction("{self._esc(text)}")\n'

    def _gen_variable_set(self, block: ET.Element, indent: int) -> str:
        pad = ' ' * (indent * self.indent_size)
        var = self._get_var_name(block)
        value = self._get_input_value(block, 'VALUE', 'None')
        return f"{pad}{var} = {value}\n"

    # ------------------------------------------------------------------
    # XML helpers
    # ------------------------------------------------------------------

    def _get_field_value(self, block: ET.Element, field_name: str, default: str = '') -> str:
        """Get <field name="...">text</field> from direct children only."""
        for child in block:
            if child.tag.endswith('field') and child.get('name') == field_name:
                if child.text:
                    return child.text
        return default

    def _get_var_name(self, block: ET.Element, default: str = 'object') -> str:
        """Get the variable name from a VAR field."""
        return self._get_field_value(block, 'VAR', default)

    def _get_value_block(self, block: ET.Element, input_name: str) -> Optional[ET.Element]:
        """Get the child block connected to a <value name="..."> input."""
        for child in block:
            if child.tag.endswith('value') and child.get('name') == input_name:
                for sub in child:
                    if sub.tag.endswith('block'):
                        return sub
        return None

    def _get_input_value(self, block: ET.Element, input_name: str, default: str = 'None') -> str:
        """Get the value expression from a <value> input, or return default."""
        child_block = self._get_value_block(block, input_name)
        if child_block is not None:
            return self._value_expr(child_block)
        return default

    def _get_statement_block(self, block: ET.Element, stmt_name: str) -> Optional[ET.Element]:
        """Get the first child block in a <statement name="..."> input."""
        for child in block:
            if child.tag.endswith('statement') and child.get('name') == stmt_name:
                for sub in child:
                    if sub.tag.endswith('block'):
                        return sub
        return None

    def _get_statement_code(self, block: ET.Element, stmt_name: str, indent: int) -> str:
        """Generate code for all blocks in a statement input. Returns 'pass' if empty."""
        first = self._get_statement_block(block, stmt_name)
        if first is None:
            return ' ' * (indent * self.indent_size) + "pass\n"
        return self._generate_block_sequence(first, indent)

    @staticmethod
    def _esc(s: str) -> str:
        """Escape a string for inclusion in a Python double-quoted string literal."""
        return s.replace('\\', '\\\\').replace('"', '\\"').replace('\n', '\\n')
