import asyncio
import builtins
import io
import json
import os
import queue
import sys
import re
import ast
import time
import threading
import traceback as tb
import importlib.util
import uuid
import xml.etree.ElementTree as ET
from contextlib import redirect_stdout
from itertools import product
from typing import Optional, Any, List

from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

# Import numpy for arange support
try:
    import numpy as np
    HAS_NUMPY = True
except ImportError:
    HAS_NUMPY = False

# Add FEDT to the path so we can import it directly
FEDT_PATH = os.path.join(os.path.dirname(__file__), '..', '..', 'FEDT')
FEDT_PATH = os.path.abspath(FEDT_PATH)
sys.path.insert(0, FEDT_PATH)

# Add Graphviz bin to PATH for rendering
os.environ['PATH'] = r'C:\Program Files\Graphviz\bin;' + os.environ.get('PATH', '')

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class CodeRequest(BaseModel):
    code: str
    mode: str = "evaluate"


class CompileRequest(BaseModel):
    xml: Optional[str] = None
    code: Optional[str] = None
    mode: str = "evaluate"


class ExecuteRequest(BaseModel):
    python_code: str
    mode: str = "evaluate"


class CompileAndExecuteRequest(BaseModel):
    xml: Optional[str] = None
    code: Optional[str] = None
    mode: str = "evaluate"


def _extract_experiment_function_name(code: str) -> Optional[str]:
    match = re.search(r'@fedt_experiment\s*\ndef\s+(\w+)\s*\(', code)
    return match.group(1) if match else None


def _load_module_from_code(code: str):
    module_name = f"_fedt_tmp_{int(time.time() * 1000)}"
    tmp_path = os.path.join(FEDT_PATH, module_name + ".py")

    with open(tmp_path, 'w', encoding='utf-8') as f:
        f.write(code)

    spec = importlib.util.spec_from_file_location(module_name, tmp_path)
    mod = importlib.util.module_from_spec(spec)
    sys.modules[module_name] = mod
    spec.loader.exec_module(mod)
    return module_name, tmp_path, mod


def _build_flowchart_svg_from_output(output: str) -> Optional[str]:
    from flowchart_render import build_flowchart

    print(f"[DEBUG] Building flowchart from output (first 200 chars): {output[:200]}")
    
    xml_location = output.split(' to ')[-1].split('\n')[0].strip()
    print(f"[DEBUG] Extracted XML location: {xml_location}")
    
    if not xml_location or not os.path.exists(xml_location):
        print(f"[DEBUG] XML file not found at: {xml_location}")
        return None

    with open(xml_location, encoding='utf-8') as xf:
        xml_content = xf.read()
    print(f"[DEBUG] Read XML content, length: {len(xml_content)}")
    os.remove(xml_location)

    xml_root = ET.fromstring(f"<data>{xml_content}</data>")
    flowchart = build_flowchart(xml_root)
    svg = flowchart.pipe(format='svg').decode('utf-8')
    svg_start = svg.find('<svg')
    result = svg[svg_start:] if svg_start >= 0 else svg
    print(f"[DEBUG] Generated SVG, length: {len(result)}")
    return result


class MeasurementData(BaseModel):
    columns: List[str]
    rows: List[List[str]]
    sample_columns_count: int = 0


# ---------------------------------------------------------------------------
# Interactive execution support (Execute mode with UI-based input prompts)
# ---------------------------------------------------------------------------

_original_input = builtins.input

execution_sessions: dict[str, "ExecutionSession"] = {}


class ExecutionSession:
    def __init__(self, session_id: str):
        self.session_id = session_id
        self.events: queue.Queue = queue.Queue()
        self.response_event = threading.Event()
        self.response_value: str = ""
        self.done = False
        self.aborted = False


class _SessionStdout:
    """Captures stdout and streams it to the session event queue in real time."""
    def __init__(self, session: ExecutionSession):
        self.session = session
        self._parts: list[str] = []

    def write(self, text: str) -> int:
        self._parts.append(text)
        if text and text.strip():
            self.session.events.put({"type": "output", "text": text})
        return len(text)

    def flush(self):
        pass

    def getvalue(self) -> str:
        return "".join(self._parts)


class InteractiveExecuteRequest(BaseModel):
    xml: Optional[str] = None
    code: Optional[str] = None
    mode: str = "execute"


class RespondRequest(BaseModel):
    value: str = ""


def _run_interactive_execution(session: ExecutionSession, code: str, mode: str):
    """Run experiment in a background thread with input() monkey-patched."""
    original_dir = os.getcwd()
    os.chdir(FEDT_PATH)

    before_files = _snapshot_fedt_files()
    _reset_measurement_state()
    module_name = None
    tmp_path = None
    
    session_stdout = _SessionStdout(session)

    def patched_input(prompt=""):
        print(f"[DEBUG] patched_input called with prompt: {prompt}")
        if session.aborted:
            raise KeyboardInterrupt("Execution aborted by user")
        print(f"[DEBUG] Sending input_required event to frontend")
        session.events.put({
            "type": "input_required",
            "prompt": str(prompt)
        })
        session.response_event.clear()
        print(f"[DEBUG] Waiting for user response...")
        if not session.response_event.wait(timeout=300):
            raise TimeoutError("No response received from user within 5 minutes")
        if session.aborted:
            raise KeyboardInterrupt("Execution aborted by user")
        print(f"[DEBUG] Received response: '{session.response_value}'")
        return session.response_value

    builtins.input = patched_input

    try:
        # Check if aborted before starting
        if session.aborted:
            session.events.put({"type": "error", "message": "Execution aborted by user"})
            return

        import control
        from control import Execute, Evaluate

        # If Execute mode, extract table structure statically and run Evaluate for flowchart
        flowchart_svg = None
        if mode == "execute":
            print("[DEBUG] Interactive Execute mode - extracting measurement structure from code")
            
            # Extract measurement and design structure statically
            measurement_data = _extract_measurement_structure(code)
            design_data = _extract_design_structure(code)
            
            print(f"[DEBUG] Extracted measurement data: {measurement_data is not None}")
            print(f"[DEBUG] Extracted design data: {design_data is not None}")
            
            # Run Evaluate to get flowchart
            try:
                control.MODE = Evaluate()
                func_name = _extract_experiment_function_name(code)
                if func_name:
                    eval_module_name, eval_tmp_path, eval_mod = _load_module_from_code(code)
                    func = getattr(eval_mod, func_name, None)
                    if func:
                        eval_captured = io.StringIO()
                        with redirect_stdout(eval_captured):
                            func()
                        eval_output = eval_captured.getvalue()
                        flowchart_svg = _build_flowchart_svg_from_output(eval_output)
                    # Clean up eval module
                    if eval_tmp_path:
                        try:
                            os.remove(eval_tmp_path)
                        except OSError:
                            pass
                    if eval_module_name:
                        sys.modules.pop(eval_module_name, None)
            except Exception as flowchart_err:
                print(f"[ERROR] Flowchart generation failed in interactive mode: {flowchart_err}")
            
            # Send measurement structure to frontend early
            session.events.put({
                "type": "measurement_structure",
                "flowchart_svg": flowchart_svg,
                "csv_measurement_data": measurement_data,
                "csv_design_data": design_data,
            })
            
            # Reset for actual Execute run
            _reset_measurement_state()

        # Now run the actual execution in the requested mode
        if mode == "execute":
            control.MODE = Execute()
        else:
            control.MODE = Evaluate()

        func_name = _extract_experiment_function_name(code)

        if func_name:
            module_name, tmp_path, mod = _load_module_from_code(code)
            func = getattr(mod, func_name, None)
            if func is None:
                session.events.put({
                    "type": "error",
                    "message": f"Function '{func_name}' not found in module",
                })
                return

            with redirect_stdout(session_stdout):
                func()
            output = session_stdout.getvalue()
        else:
            namespace = {}
            with redirect_stdout(session_stdout):
                exec(code, namespace)
            output = session_stdout.getvalue()

        # For Evaluate mode, extract flowchart from output
        if mode == "evaluate" and flowchart_svg is None:
            try:
                flowchart_svg = _build_flowchart_svg_from_output(output)
            except Exception:
                pass

        new_files = _detect_new_files(before_files)
        print(f"[DEBUG] Detected {len(new_files)} new files: {new_files}")
        csv_data = _parse_generated_csv(new_files)
        print(f"[DEBUG] Parsed CSV measurement data: {len(csv_data) if csv_data else 0} tables")
        if csv_data:
            for i, table in enumerate(csv_data):
                print(f"[DEBUG] Table {i+1} columns: {table.get('columns', [])}")
                print(f"[DEBUG] Table {i+1} rows: {len(table.get('rows', []))} rows")
        key_data = _parse_key_csv(new_files)
        print(f"[DEBUG] Parsed CSV design data: {key_data is not None}")

        session.events.put({
            "type": "complete",
            "output": output,
            "flowchart_svg": flowchart_svg,
            "generated_files": new_files,
            "csv_measurement_data": csv_data,
            "csv_design_data": key_data,
        })
    except Exception as e:
        session.events.put({
            "type": "error",
            "message": str(e),
            "traceback": tb.format_exc(),
        })
    finally:
        builtins.input = _original_input
        os.chdir(original_dir)
        session.done = True
        if tmp_path:
            try:
                os.remove(tmp_path)
            except OSError:
                pass
        if module_name:
            sys.modules.pop(module_name, None)


def _compile_xml_with_legacy_compiler(xml: str) -> str:
    compiler_path = os.path.abspath(
        os.path.join(os.path.dirname(__file__), '..', 'backend', 'app', 'compiler', 'blockly_compiler.py')
    )
    if not os.path.exists(compiler_path):
        raise RuntimeError('Legacy Blockly compiler not found (expected web_app/backend/app/compiler/blockly_compiler.py)')

    spec = importlib.util.spec_from_file_location('_legacy_blockly_compiler', compiler_path)
    compiler_module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(compiler_module)
    compiler = compiler_module.BlocklyCompiler()
    return compiler.compile_xml(xml)


def _extract_measurement_structure(code: str) -> Optional[list[dict]]:
    """Extract measurement table structure from code via AST analysis. Returns list of tables."""
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return None

    measurement_vars: set[str] = set()
    batch_vars: set[str] = set()
    immediate_vars: set[str] = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign) and isinstance(node.value, ast.Call):
            func = node.value.func
            if (
                isinstance(func, ast.Attribute)
                and isinstance(func.value, ast.Name)
                and func.attr == 'empty'
            ):
                class_name = func.value.id
                for target in node.targets:
                    if isinstance(target, ast.Name):
                        measurement_vars.add(target.id)
                        if class_name == 'BatchMeasurements':
                            batch_vars.add(target.id)
                        elif class_name == 'ImmediateMeasurements':
                            immediate_vars.add(target.id)

    if not measurement_vars:
        return None

    # Extract DOE design information (FullFactorial definitions)
    doe_designs = _extract_doe_designs(tree)

    loop_dimensions: list[tuple[str, list]] = []
    for node in ast.walk(tree):
        if not isinstance(node, ast.For) or not isinstance(node.target, ast.Name):
            continue
        values = _extract_iter_values(node.iter, doe_designs)
        if values is not None and len(values) > 0:
            loop_dimensions.append((node.target.id, values))

    # Build separate tables for each measurement variable
    tables = []
    for var_name in sorted(measurement_vars):
        measurement_columns: list[str] = []
        seen: set[str] = set()
        for node in ast.walk(tree):
            if not isinstance(node, ast.AugAssign):
                continue
            if not isinstance(node.target, ast.Name) or node.target.id != var_name:
                continue
            label = _measurement_label_from_expr(node.value)
            if label and label not in seen:
                seen.add(label)
                measurement_columns.append(label)

        if not measurement_columns:
            continue

        # Determine number of runs from DOE design
        num_runs = None
        if loop_dimensions:
            # Calculate total combinations from factorial design
            num_runs = 1
            for _, vals in loop_dimensions:
                num_runs *= len(vals)
        elif var_name in immediate_vars:
            num_runs = 1
        else:
            num_runs = 20  # Default fallback

        # Generate rows with 0-indexed Label column
        rows = []
        for i in range(num_runs):
            label = str(i)  # 0-indexed: 0, 1, 2, ...
            row = [label] + ['-'] * len(measurement_columns)
            rows.append(row)

        tables.append({
            'columns': ['Label'] + measurement_columns,
            'rows': rows,
            'sample_columns_count': 1,
        })

    return tables if tables else None


def _extract_design_structure(code: str) -> Optional[dict]:
    """Extract experiment design table structure (factors only) from code via AST analysis.
    
    Handles two patterns:
    1. DOE pattern: Factor() + FullFactorial()
    2. Simple pattern: for var in Parallel([...])
    """
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return None

    # Try DOE pattern first (Factor + FullFactorial)
    doe_result = _extract_doe_design(tree)
    if doe_result:
        return doe_result
    
    # Fall back to simple iteration pattern
    return _extract_simple_iteration_design(tree, code)


def _extract_doe_design(tree: ast.AST) -> Optional[dict]:
    """Extract design table from DOE pattern (Factor + FullFactorial)."""
    # Step 1: Extract Factor definitions
    factors = {}  # dict: factor_var_name -> (factor_name, [values])
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign) and isinstance(node.value, ast.Call):
            if (isinstance(node.value.func, ast.Name) and 
                node.value.func.id == 'Factor' and
                len(node.value.args) >= 2):
                # Factor("name", [values])
                factor_name = _literal_to_string(node.value.args[0])
                values = _extract_list_values(node.value.args[1])
                if values and isinstance(node.targets[0], ast.Name):
                    factors[node.targets[0].id] = (factor_name, values)

    if not factors:
        return None

    # Step 2: Find FullFactorial and extract factor order
    full_factorial_factors = []
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign) and isinstance(node.value, ast.Call):
            if (isinstance(node.value.func, ast.Name) and 
                node.value.func.id == 'FullFactorial'):
                # FullFactorial(factor1, factor2, ...)
                for arg in node.value.args:
                    if isinstance(arg, ast.Name) and arg.id in factors:
                        full_factorial_factors.append(arg.id)

    if not full_factorial_factors:
        return None

    # Step 3: Find loop variable name (e.g., 'iteration')
    loop_var = None
    for node in ast.walk(tree):
        if isinstance(node, ast.For) and isinstance(node.target, ast.Name):
            # Check if this loop iterates over a FullFactorial design
            if isinstance(node.iter, ast.Call):
                loop_var = node.target.id
                break

    # Step 4: Extract CAD_vars mappings and instruction parameters
    cad_var_mappings = {}  # dict: cad_key -> factor_var (if mapped from iteration)
    direct_factor_mappings = {}  # dict: param_key -> factor_var (e.g., material=iteration["material"])
    additional_params = {}  # dict: param_name -> constant value
    
    # Look for CAD_vars in for-loop body
    for node in ast.walk(tree):
        if isinstance(node, ast.For):
            for child in ast.walk(node):
                # Look for CAD_vars={'width': iteration["rect_length"], 'height': 20}
                if isinstance(child, ast.Call):
                    for keyword in getattr(child, 'keywords', []):
                        if keyword.arg == 'CAD_vars' and isinstance(keyword.value, ast.Dict):
                            for key_node, val_node in zip(keyword.value.keys, keyword.value.values):
                                cad_key = _literal_to_string(key_node)
                                # Check if it's iteration["factor_name"]
                                if (isinstance(val_node, ast.Subscript) and 
                                    isinstance(val_node.value, ast.Name) and 
                                    val_node.value.id == loop_var and
                                    isinstance(val_node.slice, ast.Constant)):
                                    # Map CAD key to factor variable
                                    factor_key = val_node.slice.value
                                    # Find which factor variable this refers to
                                    for fvar in full_factorial_factors:
                                        if factors[fvar][0] == factor_key or fvar == factor_key:
                                            cad_var_mappings[cad_key] = fvar
                                            break
                                # Check if it's a constant
                                elif isinstance(val_node, ast.Constant):
                                    additional_params[cad_key] = val_node.value
                        
                        # Also check for direct keyword args like material=iteration["material"]
                        elif keyword.arg and isinstance(keyword.value, ast.Subscript):
                            if (isinstance(keyword.value.value, ast.Name) and 
                                keyword.value.value.id == loop_var and
                                isinstance(keyword.value.slice, ast.Constant)):
                                factor_key = keyword.value.slice.value
                                # Find which factor variable this refers to
                                for fvar in full_factorial_factors:
                                    if factors[fvar][0] == factor_key or fvar == factor_key:
                                        direct_factor_mappings[keyword.arg] = fvar
                                        break
                
                # Look for instruction() calls with key=value patterns  
                if isinstance(child, ast.Call) and isinstance(child.func, ast.Name):
                    if child.func.id == 'instruction' and len(child.args) > 0:
                        arg = child.args[0]
                        if isinstance(arg, ast.Constant) and isinstance(arg.value, str):
                            # Parse "Configure ... power=100, speed=50" patterns
                            import re
                            matches = re.findall(r'(\w+)=(\d+(?:\.\d+)?)', arg.value)
                            for param, value in matches:
                                if param not in additional_params:
                                    try:
                                        additional_params[param] = float(value) if '.' in value else int(value)
                                    except:
                                        additional_params[param] = value

    # Step 5: Build column names and data
    columns = ['Label']
    column_data = []  # List of lists, one per column (excluding Label)
    factor_to_column = {}  # Track which factor variables have been added
    
    # Add CAD-mapped factor columns first (e.g., 'width' instead of 'rect_length')
    for cad_key, fvar in cad_var_mappings.items():
        columns.append(cad_key)
        _, values = factors[fvar]
        column_data.append(values)
        factor_to_column[fvar] = cad_key
    
    # Add direct factor mappings (e.g., material=iteration["material"])
    for param_key, fvar in direct_factor_mappings.items():
        if fvar not in factor_to_column:
            columns.append(param_key)
            _, values = factors[fvar]
            column_data.append(values)
            factor_to_column[fvar] = param_key
    
    # Add remaining factors that weren't mapped
    for fvar in full_factorial_factors:
        if fvar not in factor_to_column:
            factor_name, values = factors[fvar]
            columns.append(factor_name)
            column_data.append(values)
            factor_to_column[fvar] = factor_name
    
    # Add constant parameters
    for param_name in sorted(additional_params.keys()):
        columns.append(param_name)
        # This will be constant for all rows
    
    # Step 6: Generate all combinations
    if column_data:
        combinations = list(product(*column_data))
    else:
        return None
    
    # Build rows
    rows = []
    for idx, combo in enumerate(combinations):
        label = str(idx)  # Use numeric labels like actual CSV (0, 1, 2, ...)
        row_vals = [str(v) for v in combo]
        # Add constant parameters
        param_vals = [str(additional_params[k]) for k in sorted(additional_params.keys())]
        rows.append([label] + row_vals + param_vals)

    return {
        'columns': columns,
        'rows': rows,
    }


def _extract_simple_iteration_design(tree: ast.AST, code: str) -> Optional[dict]:
    """Extract design table from simple iteration pattern: for var in Parallel([...])."""
    import re
    
    # Find for loops that iterate over Parallel/Series/shuffle with list literals
    factors = []  # list of (var_name, [values])
    
    for node in ast.walk(tree):
        if not isinstance(node, ast.For):
            continue
        
        # Check if target is a simple name (loop variable)
        if not isinstance(node.target, ast.Name):
            continue
        
        var_name = node.target.id
        
        # Check if iterating over Parallel/Series/shuffle call
        if not isinstance(node.iter, ast.Call):
            continue
        
        func = node.iter.func
        if not isinstance(func, ast.Name):
            continue
        
        if func.id not in ('Parallel', 'Series', 'shuffle'):
            continue
        
        # Extract the list from Parallel([...])
        if len(node.iter.args) > 0:
            arg = node.iter.args[0]
            values = _extract_list_values(arg)
            if values:
                factors.append((var_name, values))
    
    if not factors:
        return None
    
    # Extract keyword arguments from function calls in the loop body
    # e.g., Laser.fab(..., material=material, power=100)
    additional_params = {}
    
    for node in ast.walk(tree):
        if isinstance(node, ast.For):
            for child in ast.walk(node):
                if isinstance(child, ast.Call):
                    for keyword in getattr(child, 'keywords', []):
                        if keyword.arg and isinstance(keyword.value, ast.Constant):
                            # Constant keyword argument (e.g., power=100)
                            additional_params[keyword.arg] = keyword.value.value
    
    # Build design table
    columns = ['Label']
    column_data = []
    
    # Add factors as columns
    for var_name, values in factors:
        columns.append(var_name)
        column_data.append(values)
    
    # Add constant parameters
    for param_name in sorted(additional_params.keys()):
        columns.append(param_name)
    
    # Generate all combinations
    if column_data:
        combinations = list(product(*column_data))
    else:
        return None
    
    # Build rows
    rows = []
    for idx, combo in enumerate(combinations):
        label = str(idx)
        row_vals = [str(v) for v in combo]
        # Add constant parameters
        param_vals = [str(additional_params[k]) for k in sorted(additional_params.keys())]
        rows.append([label] + row_vals + param_vals)
    
    return {
        'columns': columns,
        'rows': rows,
    }


def _evaluate_range_call(node: ast.Call) -> Optional[list]:
    """Evaluate a range() call and return the list of values."""
    try:
        args = []
        for arg in node.args:
            val = _eval_expr_to_number(arg)
            if val is None:
                return None
            args.append(int(val))
        
        if len(args) == 1:
            return list(range(args[0]))
        elif len(args) == 2:
            return list(range(args[0], args[1]))
        elif len(args) == 3:
            return list(range(args[0], args[1], args[2]))
    except (ValueError, TypeError):
        return None
    return None


def _evaluate_arange_call(node: ast.Call) -> Optional[list]:
    """Evaluate a numpy.arange() call and return the list of values."""
    if not HAS_NUMPY:
        return None
    
    try:
        args = []
        for arg in node.args:
            val = _eval_expr_to_number(arg)
            if val is None:
                return None
            args.append(val)
        
        if len(args) == 1:
            arr = np.arange(args[0])
        elif len(args) == 2:
            arr = np.arange(args[0], args[1])
        elif len(args) == 3:
            arr = np.arange(args[0], args[1], args[2])
        else:
            return None
        
        # Convert numpy array to Python list
        return arr.tolist()
    except (ValueError, TypeError):
        return None


def _extract_list_values(node: ast.AST) -> Optional[list]:
    """Extract values from a list literal, range(), or arange()."""
    # Handle explicit lists
    if isinstance(node, ast.List):
        values = []
        for elt in node.elts:
            if isinstance(elt, ast.Constant):
                values.append(elt.value)
            else:
                values.append(_literal_to_string(elt))
        return values
    
    # Handle range() calls
    if isinstance(node, ast.Call):
        # Check for range(...)
        if isinstance(node.func, ast.Name) and node.func.id == 'range':
            return _evaluate_range_call(node)
        
        # Check for arange(...) - direct import
        if isinstance(node.func, ast.Name) and node.func.id == 'arange':
            return _evaluate_arange_call(node)
        
        # Check for np.arange(...) or numpy.arange(...)
        if isinstance(node.func, ast.Attribute) and node.func.attr == 'arange':
            if isinstance(node.func.value, ast.Name) and node.func.value.id in ('np', 'numpy'):
                return _evaluate_arange_call(node)
    
    return None


def _extract_doe_designs(tree: ast.AST) -> dict[str, int]:
    """Extract DOE design variables and their expected run counts.
    Returns a dict mapping design variable names to run counts.
    """
    designs = {}
    factor_counts = {}
    
    # First pass: find Factor definitions and count their levels
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign) and isinstance(node.value, ast.Call):
            if (isinstance(node.value.func, ast.Name) and 
                node.value.func.id == 'Factor' and
                len(node.value.args) >= 2):
                # Factor("name", [levels])
                levels_arg = node.value.args[1]
                level_count = _count_list_elements(levels_arg)
                if level_count and isinstance(node.targets[0], ast.Name):
                    factor_counts[node.targets[0].id] = level_count
    
    # Second pass: find FullFactorial definitions
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign) and isinstance(node.value, ast.Call):
            if (isinstance(node.value.func, ast.Name) and 
                node.value.func.id == 'FullFactorial'):
                # FullFactorial(factor1, factor2, ...)
                run_count = 1
                for arg in node.value.args:
                    if isinstance(arg, ast.Name) and arg.id in factor_counts:
                        run_count *= factor_counts[arg.id]
                if isinstance(node.targets[0], ast.Name):
                    designs[node.targets[0].id] = run_count
    
    return designs


def _count_list_elements(node: ast.AST) -> Optional[int]:
    """Count elements in a list literal, range(), or arange()."""
    # Handle explicit lists
    if isinstance(node, ast.List):
        return len(node.elts)
    
    # Handle range() and arange() by evaluating them
    if isinstance(node, ast.Call):
        # Check for range(...)
        if isinstance(node.func, ast.Name) and node.func.id == 'range':
            values = _evaluate_range_call(node)
            return len(values) if values else None
        
        # Check for arange(...) - direct import
        if isinstance(node.func, ast.Name) and node.func.id == 'arange':
            values = _evaluate_arange_call(node)
            return len(values) if values else None
        
        # Check for np.arange(...) or numpy.arange(...)
        if isinstance(node.func, ast.Attribute) and node.func.attr == 'arange':
            if isinstance(node.func.value, ast.Name) and node.func.value.id in ('np', 'numpy'):
                values = _evaluate_arange_call(node)
                return len(values) if values else None
    
    return None


def _eval_expr_to_number(node: ast.AST) -> Optional[float]:
    """Try to evaluate an AST expression to a numeric value, handling include_last."""
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
        return node.value
    if isinstance(node, ast.Name):
        # Handle known constants
        if node.id == 'include_last':
            return 0.0001
        return None
    if isinstance(node, ast.BinOp):
        left = _eval_expr_to_number(node.left)
        right = _eval_expr_to_number(node.right)
        if left is None or right is None:
            return None
        if isinstance(node.op, ast.Add):
            return left + right
        if isinstance(node.op, ast.Sub):
            return left - right
        if isinstance(node.op, ast.Mult):
            return left * right
        if isinstance(node.op, ast.Div):
            return left / right
        return None
    if isinstance(node, ast.UnaryOp):
        if isinstance(node.op, ast.USub):
            val = _eval_expr_to_number(node.operand)
            return -val if val is not None else None
        if isinstance(node.op, ast.UAdd):
            return _eval_expr_to_number(node.operand)
    return None


def _extract_iter_values(iter_node: ast.AST, doe_designs: dict[str, int] = None) -> Optional[list]:
    if doe_designs is None:
        doe_designs = {}
    
    if not isinstance(iter_node, ast.Call) or not isinstance(iter_node.func, ast.Name):
        return None
    if iter_node.func.id not in {'Parallel', 'Series', 'shuffle'}:
        return None
    if len(iter_node.args) != 1:
        return None

    source = iter_node.args[0]
    
    # Handle list() wrapper: Parallel(list(...)) or Series(list(...))
    if isinstance(source, ast.Call) and isinstance(source.func, ast.Name) and source.func.id == 'list':
        if len(source.args) == 1:
            source = source.args[0]
    
    if isinstance(source, ast.List):
        return [_literal_to_string(elt) for elt in source.elts]

    if isinstance(source, ast.Call) and isinstance(source.func, ast.Name) and source.func.id == 'range':
        int_args = []
        for arg in source.args:
            if isinstance(arg, ast.Constant) and isinstance(arg.value, int):
                int_args.append(arg.value)
            else:
                return None
        if 1 <= len(int_args) <= 3:
            return list(range(*int_args))
    
    # Handle arange: Parallel(arange(start, stop, step))
    if isinstance(source, ast.Call) and isinstance(source.func, ast.Name) and source.func.id == 'arange':
        args = []
        for arg in source.args:
            arg_value = _eval_expr_to_number(arg)
            if arg_value is not None:
                args.append(arg_value)
            else:
                return None
        if 1 <= len(args) <= 3:
            if len(args) == 1:
                start, stop, step = 0, args[0], 1
            elif len(args) == 2:
                start, stop, step = args[0], args[1], 1
            else:
                start, stop, step = args
            
            values = []
            current = start
            if step > 0:
                while current < stop:
                    values.append(int(current) if isinstance(step, int) and current == int(current) else current)
                    current += step
            elif step < 0:
                while current > stop:
                    values.append(int(current) if isinstance(step, int) and current == int(current) else current)
                    current += step
            return values
    
    # Handle DOE pattern: design.runs()
    if isinstance(source, ast.Call) and isinstance(source.func, ast.Attribute):
        if source.func.attr == 'runs' and isinstance(source.func.value, ast.Name):
            design_var = source.func.value.id
            if design_var in doe_designs:
                run_count = doe_designs[design_var]
                return [str(i + 1) for i in range(run_count)]
    
    return None


def _measurement_label_from_expr(expr: ast.AST) -> Optional[str]:
    if not isinstance(expr, ast.Call) or not isinstance(expr.func, ast.Attribute):
        return None
    if not isinstance(expr.func.value, ast.Name):
        return None
    tool = expr.func.value.id
    method = expr.func.attr
    if tool == 'Scale' and method == 'measure_weight':
        # Extract outcome name from second argument: Scale.measure_weight(obj, "outcome_name")
        if len(expr.args) >= 2:
            outcome = _literal_to_string(expr.args[1])
            return f'{outcome} (g)'
        return 'Weight (g)'
    if tool == 'Calipers' and method == 'measure_size' and len(expr.args) >= 2:
        # Extract outcome name from third argument: Calipers.measure_size(obj, axis, "outcome_name")
        if len(expr.args) >= 3:
            outcome = _literal_to_string(expr.args[2])
            return f'{outcome} (mm)'
        axis = _literal_to_string(expr.args[1])
        return f'Size: {axis} (mm)'
    if tool == 'Stopwatch' and method == 'measure_time':
        # Extract outcome name from second argument: Stopwatch.measure_time(obj, "outcome_name")
        if len(expr.args) >= 2:
            outcome = _literal_to_string(expr.args[1])
            return f'{outcome} (s)'
        return 'Time (s)'
    if tool == 'Camera' and method == 'take_picture':
        # Extract outcome name from second argument: Camera.take_picture(obj, "outcome_name")
        if len(expr.args) >= 2:
            outcome = _literal_to_string(expr.args[1])
            return outcome
        return 'Photo'
    if tool == 'Multimeter' and method == 'measure_resistance':
        # Multimeter.measure_resistance(obj)
        return 'resistance: 1cm along the edge of the shape (ohms)'
    if tool == 'Multimeter' and method == 'measure_current':
        # Multimeter.measure_current(obj)
        return 'current: whole object (amperes)'
    if tool == 'Anemometer' and method == 'measure_airflow':
        # Extract feature name from second argument: Anemometer.measure_airflow(obj, "feature")
        if len(expr.args) >= 2:
            feature = _literal_to_string(expr.args[1])
            return f'airspeed: {feature} (m/s)'
        return 'airspeed: output outlet (m/s)'
    if tool == 'Protractor' and method == 'measure_angle':
        # Extract dimension from second argument: Protractor.measure_angle(obj, "dimension")
        if len(expr.args) >= 2:
            dimension = _literal_to_string(expr.args[1])
            return f'angle: {dimension} (degrees)'
        return 'angle: most obvious object feature (degrees)'
    if tool == 'ForceGauge' and method == 'measure_force':
        # ForceGauge.measure_force(obj, feature)
        if len(expr.args) >= 2:
            feature = _literal_to_string(expr.args[1])
            return f'force: {feature} (kg)'
        return 'force: n/a (kg)'
    if tool == 'PressureSensor' and method == 'measure_pressure':
        # PressureSensor.measure_pressure(obj)
        return 'pressure: air outlet (psi)'
    if tool == 'Human' and method == 'judge_something':
        # Human.judge_something(obj, aspect)
        if len(expr.args) >= 2:
            aspect = _literal_to_string(expr.args[1])
            return f'measured: {aspect}'
        return 'measured: n/a'
    return f'{tool}.{method}'


def _literal_to_string(node: ast.AST) -> str:
    if isinstance(node, ast.Constant):
        return str(node.value)
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.USub) and isinstance(node.operand, ast.Constant):
        return str(-node.operand.value)
    if isinstance(node, ast.Name):
        return node.id
    try:
        return ast.unparse(node)
    except Exception:
        return str(node)


def _reset_measurement_state():
    """Reset class-level mutable state that persists across runs."""
    try:
        from measurement import ImmediateMeasurements
        ImmediateMeasurements.objects = []
        ImmediateMeasurements.measurements = []
        ImmediateMeasurements.data_points = {}
        ImmediateMeasurements.csv = None
    except ImportError:
        pass
    try:
        import fabricate
        fabricate.CURRENT_UID = 0
    except ImportError:
        pass
    try:
        import design
        design.CURRENT_UID = 0
    except ImportError:
        pass


def _parse_generated_csv(new_files: list[str]) -> list[dict]:
    """Parse ALL generated CSVs (non-key) into MeasurementData format."""
    csv_files = [f for f in new_files if f.startswith("expt_csvs/") and f.endswith(".csv") and "_key" not in f]
    if not csv_files:
        return []
    
    result = []
    for csv_file in csv_files:
        csv_path = os.path.join(FEDT_PATH, csv_file)
        if not os.path.exists(csv_path):
            continue
        try:
            import csv
            with open(csv_path, 'r', newline='', encoding='utf-8') as f:
                reader = csv.reader(f)
                headers = next(reader, None)
                if not headers:
                    continue
                rows = [row for row in reader if any(cell.strip() for cell in row)]
            # First column is "Label" (sample identifier)
            result.append({
                "columns": headers,
                "rows": rows,
                "sample_columns_count": 1,
            })
        except Exception:
            continue
    
    return result


def _parse_key_csv(new_files: list[str]) -> Optional[dict]:
    """Parse the most recent generated _key.csv into table format."""
    key_files = [f for f in new_files if f.startswith("expt_csvs/") and f.endswith("_key.csv")]
    if not key_files:
        return None
    key_path = os.path.join(FEDT_PATH, key_files[-1])
    if not os.path.exists(key_path):
        return None
    try:
        import csv
        with open(key_path, 'r', newline='', encoding='utf-8') as f:
            reader = csv.reader(f)
            headers = next(reader, None)
            if not headers:
                return None
            rows = [row for row in reader if any(cell.strip() for cell in row)]
        return {
            "columns": headers,
            "rows": rows,
        }
    except Exception:
        return None


def _execute_code(code: str, mode: str = "evaluate", return_flowchart: bool = False):
    original_dir = os.getcwd()
    os.chdir(FEDT_PATH)

    module_name = None
    tmp_path = None
    before_files = _snapshot_fedt_files()
    _reset_measurement_state()

    try:
        import control
        from control import Execute, Evaluate

        # If Execute mode needs flowchart, run Evaluate first to get clean flowchart
        flowchart_svg = None
        if mode == "execute" and return_flowchart:
            print("[DEBUG] Execute mode with flowchart requested - running Evaluate first")
            try:
                # Run in Evaluate mode first to generate flowchart XML
                control.MODE = Evaluate()
                func_name = _extract_experiment_function_name(code)
                print(f"[DEBUG] Experiment function name: {func_name}")
                if func_name:
                    eval_module_name, eval_tmp_path, eval_mod = _load_module_from_code(code)
                    func = getattr(eval_mod, func_name, None)
                    if func:
                        print(f"[DEBUG] Running {func_name} in Evaluate mode")
                        eval_captured = io.StringIO()
                        with redirect_stdout(eval_captured):
                            func()
                        eval_output = eval_captured.getvalue()
                        print(f"[DEBUG] Evaluate output: {eval_output[:200]}")
                        flowchart_svg = _build_flowchart_svg_from_output(eval_output)
                        print(f"[DEBUG] Flowchart SVG generated: {bool(flowchart_svg)}")
                    # Clean up eval module
                    if eval_tmp_path:
                        try:
                            os.remove(eval_tmp_path)
                        except OSError:
                            pass
                    if eval_module_name:
                        sys.modules.pop(eval_module_name, None)
            except Exception as flowchart_err:
                # Log but don't fail the whole execution if flowchart generation fails
                print(f"[ERROR] Flowchart generation failed: {flowchart_err}")
                import traceback
                traceback.print_exc()
            # Reset state for actual Execute run
            _reset_measurement_state()

        # Now run the actual execution in the requested mode
        if mode == "execute":
            control.MODE = Execute()
        else:
            control.MODE = Evaluate()

        func_name = _extract_experiment_function_name(code)

        if func_name:
            module_name, tmp_path, mod = _load_module_from_code(code)
            func = getattr(mod, func_name, None)
            if func is None:
                return {"success": False, "error": f"Function '{func_name}' not found in module", "output": ""}

            captured = io.StringIO()
            with redirect_stdout(captured):
                func()
            output = captured.getvalue()
        else:
            namespace = {}
            captured = io.StringIO()
            with redirect_stdout(captured):
                exec(code, namespace)
            output = captured.getvalue()

        # For Evaluate mode, extract flowchart from output
        if mode == "evaluate" and return_flowchart:
            flowchart_svg = _build_flowchart_svg_from_output(output)

        new_files = _detect_new_files(before_files)
        csv_data = _parse_generated_csv(new_files)
        key_data = _parse_key_csv(new_files)

        return {
            "success": True,
            "output": output,
            "flowchart_svg": flowchart_svg,
            "generated_files": new_files,
            "csv_measurement_data": csv_data,
            "csv_design_data": key_data,
        }
    except Exception as e:
        return {"success": False, "error": str(e), "traceback": tb.format_exc(), "output": "", "generated_files": []}
    finally:
        os.chdir(original_dir)
        if tmp_path:
            try:
                os.remove(tmp_path)
            except OSError:
                pass
        if module_name:
            sys.modules.pop(module_name, None)


@app.get("/api/health")
def health():
    compiler_path = os.path.abspath(
        os.path.join(os.path.dirname(__file__), '..', 'backend', 'app', 'compiler', 'blockly_compiler.py')
    )
    return {
        "status": "healthy",
        "fedt_path": FEDT_PATH,
        "fedt_available": os.path.exists(FEDT_PATH),
        "legacy_compiler_available": os.path.exists(compiler_path)
    }


GEOMETRY_DIR = os.path.join(FEDT_PATH, "uploaded")
ALLOWED_EXTENSIONS = {'.svg', '.stl'}

@app.get("/api/geometry-files")
def list_geometry_files():
    """List uploaded geometry files."""
    os.makedirs(GEOMETRY_DIR, exist_ok=True)
    files = []
    for f in sorted(os.listdir(GEOMETRY_DIR)):
        ext = os.path.splitext(f)[1].lower()
        if ext in ALLOWED_EXTENSIONS:
            files.append({"name": f, "type": ext[1:]})
    return {"files": files}

@app.post("/api/upload-geometry")
async def upload_geometry(file: UploadFile = File(...)):
    """Upload an SVG or STL geometry file."""
    if not file.filename:
        return {"success": False, "error": "No filename provided"}

    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        return {"success": False, "error": f"Only SVG and STL files are allowed (got {ext})"}

    # Sanitize filename - only allow alphanumeric, dash, underscore, dot
    import re
    safe_name = re.sub(r'[^\w\-.]', '_', file.filename)

    os.makedirs(GEOMETRY_DIR, exist_ok=True)
    dest = os.path.join(GEOMETRY_DIR, safe_name)
    content = await file.read()
    with open(dest, 'wb') as f:
        f.write(content)

    return {"success": True, "filename": safe_name}

@app.delete("/api/geometry-files/{filename}")
def delete_geometry_file(filename: str):
    """Delete an uploaded geometry file."""
    import re
    safe_name = re.sub(r'[^\w\-.]', '_', filename)
    filepath = os.path.join(GEOMETRY_DIR, safe_name)
    if not os.path.exists(filepath):
        return {"success": False, "error": "File not found"}
    ext = os.path.splitext(safe_name)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        return {"success": False, "error": "Invalid file type"}
    os.remove(filepath)
    return {"success": True}


# ---------------------------------------------------------------------------
# Output files (generated during experiment execution)
# ---------------------------------------------------------------------------
OUTPUT_EXTENSIONS = {'.xml', '.csv', '.gcode', '.plf', '.vcsettings'}

# Core FEDT library files that must never be listed as deletable outputs
_PROTECTED_FILES = {
    'transform.xml', 'mappings.xml', 'fedt_mappings.xml',
    'laser_settings_base.vcsettings', 'machine.json', 'process.json',
}

def _list_output_files() -> list[dict]:
    """List generated output files in the FEDT directory."""
    files = []
    for f in sorted(os.listdir(FEDT_PATH), reverse=True):
        if f in _PROTECTED_FILES:
            continue
        ext = os.path.splitext(f)[1].lower()
        if ext in OUTPUT_EXTENSIONS:
            full = os.path.join(FEDT_PATH, f)
            stat = os.stat(full)
            files.append({
                "name": f,
                "type": ext[1:],
                "size": stat.st_size,
                "modified": stat.st_mtime,
            })
    # Also include generated SVGs in expt_svgs/
    expt_svgs = os.path.join(FEDT_PATH, "expt_svgs")
    if os.path.isdir(expt_svgs):
        for f in sorted(os.listdir(expt_svgs), reverse=True):
            ext = os.path.splitext(f)[1].lower()
            if ext == '.svg':
                full = os.path.join(expt_svgs, f)
                stat = os.stat(full)
                files.append({
                    "name": f"expt_svgs/{f}",
                    "type": "svg",
                    "size": stat.st_size,
                    "modified": stat.st_mtime,
                })
    # Also include generated CSVs in expt_csvs/
    expt_csvs = os.path.join(FEDT_PATH, "expt_csvs")
    if os.path.isdir(expt_csvs):
        for f in sorted(os.listdir(expt_csvs), reverse=True):
            ext = os.path.splitext(f)[1].lower()
            if ext == '.csv':
                full = os.path.join(expt_csvs, f)
                stat = os.stat(full)
                files.append({
                    "name": f"expt_csvs/{f}",
                    "type": "csv",
                    "size": stat.st_size,
                    "modified": stat.st_mtime,
                })
    # Also include flowchart renders in expt_flowcharts/
    expt_fc = os.path.join(FEDT_PATH, "expt_flowcharts")
    if os.path.isdir(expt_fc):
        for f in sorted(os.listdir(expt_fc), reverse=True):
            ext = os.path.splitext(f)[1].lower()
            if ext in ('.png', '.pdf'):
                full = os.path.join(expt_fc, f)
                stat = os.stat(full)
                files.append({
                    "name": f"expt_flowcharts/{f}",
                    "type": ext[1:],
                    "size": stat.st_size,
                    "modified": stat.st_mtime,
                })
    return files

def _snapshot_fedt_files() -> set[str]:
    """Snapshot filenames in FEDT_PATH before execution."""
    result = set()
    for f in os.listdir(FEDT_PATH):
        result.add(f)
    for subdir in ("expt_svgs", "expt_csvs", "expt_flowcharts"):
        d = os.path.join(FEDT_PATH, subdir)
        if os.path.isdir(d):
            for f in os.listdir(d):
                result.add(f"{subdir}/{f}")
    return result

def _detect_new_files(before: set[str]) -> list[str]:
    """Return list of files created since the snapshot, excluding temp files."""
    after = _snapshot_fedt_files()
    new = after - before
    return sorted(f for f in new if not f.startswith("_fedt_tmp_"))

@app.get("/api/output-files")
def list_output_files():
    return {"files": _list_output_files()}

@app.get("/api/output-files/{filename:path}")
def download_output_file(filename: str):
    import re
    safe_name = re.sub(r'[^\w\-./]', '_', filename)
    filepath = os.path.join(FEDT_PATH, safe_name)
    if not os.path.exists(filepath):
        return {"success": False, "error": "File not found"}
    from fastapi.responses import FileResponse
    return FileResponse(filepath, filename=os.path.basename(safe_name))

@app.delete("/api/output-files/{filename:path}")
def delete_output_file(filename: str):
    import re
    safe_name = re.sub(r'[^\w\-./]', '_', filename)
    base = os.path.basename(safe_name)
    if base in _PROTECTED_FILES:
        return {"success": False, "error": f"'{base}' is a core FEDT file and cannot be deleted"}
    filepath = os.path.join(FEDT_PATH, safe_name)
    if not os.path.exists(filepath):
        return {"success": False, "error": "File not found"}
    ext = os.path.splitext(safe_name)[1].lower()
    if ext not in OUTPUT_EXTENSIONS and ext != '.svg':
        return {"success": False, "error": "Invalid file type"}
    try:
        os.remove(filepath)
    except PermissionError:
        return {"success": False, "error": f"File is locked by another process. Close any program using '{base}' and try again."}
    except OSError as e:
        return {"success": False, "error": str(e)}
    return {"success": True}


@app.post("/api/compile")
def compile_blocks(req: CompileRequest):
    try:
        if req.code:
            return {"success": True, "python_code": req.code, "error": None}
        if req.xml:
            python_code = _compile_xml_with_legacy_compiler(req.xml)
            return {"success": True, "python_code": python_code, "error": None}
        return {"success": False, "python_code": "", "error": "Either xml or code must be provided"}
    except Exception as e:
        return {"success": False, "python_code": "", "error": str(e)}


@app.post("/api/execute")
def execute_code(req: ExecuteRequest):
    result = _execute_code(req.python_code, mode=req.mode, return_flowchart=True)
    measurement = None
    design = None
    if req.mode.lower() == "evaluate":
        measurement = _extract_measurement_structure(req.python_code)
        design = _extract_design_structure(req.python_code)
    else:
        measurement = result.get("csv_measurement_data")
        design = result.get("csv_design_data")
    return {
        "success": result.get("success", False),
        "python_code": req.python_code,
        "flowchart_svg": result.get("flowchart_svg"),
        "csv_data": None,
        "gcode": None,
        "logs": result.get("output", ""),
        "measurement_data": measurement,
        "design_data": design,
        "error": result.get("error")
    }


@app.post("/api/compile-and-execute")
def compile_and_execute(req: CompileAndExecuteRequest):
    try:
        python_code = req.code or ''
        if not python_code and req.xml:
            python_code = _compile_xml_with_legacy_compiler(req.xml)
        if not python_code:
            return {"success": False, "python_code": "", "error": "Either xml or code must be provided"}

        result = _execute_code(python_code, mode=req.mode, return_flowchart=True)
        measurement = None
        design = None
        if req.mode.lower() == "evaluate":
            measurement = _extract_measurement_structure(python_code)
            design = _extract_design_structure(python_code)
        else:
            measurement = result.get("csv_measurement_data")
            design = result.get("csv_design_data")
        return {
            "success": result.get("success", False),
            "python_code": python_code,
            "flowchart_svg": result.get("flowchart_svg"),
            "csv_data": None,
            "gcode": None,
            "logs": result.get("output", ""),
            "measurement_data": measurement,
            "design_data": design,
            "generated_files": result.get("generated_files", []),
            "error": result.get("error")
        }
    except Exception as e:
        return {"success": False, "python_code": "", "error": str(e)}


@app.post("/api/flowchart")
def generate_flowchart(req: CodeRequest):
    result = _execute_code(req.code, mode="evaluate", return_flowchart=True)
    if result.get("success") and result.get("flowchart_svg"):
        return {"success": True, "svg": result.get("flowchart_svg")}
    return {
        "success": False,
        "error": result.get("error") or "Flowchart generation failed",
        "output": result.get("output", "")
    }


@app.post("/api/run")
def run_experiment(req: CodeRequest):
    result = _execute_code(req.code, mode=req.mode, return_flowchart=False)
    if result.get("success"):
        return {"success": True, "output": result.get("output", "")}
    return {
        "success": False,
        "error": result.get("error") or "Run failed",
        "traceback": result.get("traceback")
    }


# ---------------------------------------------------------------------------
# Interactive execution endpoints (Execute mode with UI-based input prompts)
# ---------------------------------------------------------------------------

@app.post("/api/run-interactive")
def run_interactive(req: InteractiveExecuteRequest):
    try:
        python_code = req.code or ""
        if not python_code and req.xml:
            python_code = _compile_xml_with_legacy_compiler(req.xml)
        if not python_code:
            return {"success": False, "error": "Either xml or code must be provided"}

        session_id = str(uuid.uuid4())
        session = ExecutionSession(session_id)
        execution_sessions[session_id] = session

        thread = threading.Thread(
            target=_run_interactive_execution,
            args=(session, python_code, req.mode),
            daemon=True,
        )
        thread.start()

        measurement = None
        design = None
        if req.mode.lower() == "evaluate":
            measurement = _extract_measurement_structure(python_code)
            design = _extract_design_structure(python_code)

        return {
            "success": True,
            "session_id": session_id,
            "python_code": python_code,
            "measurement_data": measurement,
            "design_data": design,
        }
    except Exception as e:
        return {"success": False, "error": str(e)}


@app.get("/api/execution-stream/{session_id}")
async def execution_stream(session_id: str):
    session = execution_sessions.get(session_id)
    if not session:
        async def error_gen():
            yield f"data: {json.dumps({'type': 'error', 'message': 'Session not found'})}\n\n"
        return StreamingResponse(error_gen(), media_type="text/event-stream")

    async def event_generator():
        while True:
            try:
                event = session.events.get_nowait()
                yield f"data: {json.dumps(event)}\n\n"
                if event.get("type") in ("complete", "error"):
                    break
            except queue.Empty:
                if session.done:
                    break
                await asyncio.sleep(0.3)
                yield f": heartbeat\n\n"
        execution_sessions.pop(session_id, None)

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "Connection": "keep-alive"},
    )


@app.post("/api/execution-respond/{session_id}")
def execution_respond(session_id: str, req: RespondRequest):
    print(f"[DEBUG] Received response for session {session_id}: value='{req.value}'")
    session = execution_sessions.get(session_id)
    if not session:
        print(f"[DEBUG] Session {session_id} not found")
        return {"success": False, "error": "Session not found"}
    print(f"[DEBUG] Setting response value and unblocking wait...")
    session.response_value = req.value
    session.response_event.set()
    print(f"[DEBUG] Response processed successfully")
    return {"success": True}


@app.post("/api/execution-abort/{session_id}")
def execution_abort(session_id: str):
    """Abort a running interactive execution."""
    session = execution_sessions.get(session_id)
    if not session:
        return {"success": False, "error": "Session not found"}
    session.aborted = True
    session.response_event.set()  # Unblock if waiting for input
    session.events.put({"type": "error", "message": "Execution aborted by user"})
    session.done = True
    return {"success": True}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=5000, reload=True)
