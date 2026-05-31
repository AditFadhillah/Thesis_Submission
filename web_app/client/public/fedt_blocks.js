// Custom Blockly Blocks for FEDT
// These blocks represent FEDT concepts and generate Python code

// ============================================
// EXPERIMENT STRUCTURE
// ============================================

Blockly.Blocks['fedt_experiment'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("FEDT Experiment")
        .appendField(new Blockly.FieldTextInput("my_experiment"), "NAME");
    this.appendStatementInput("BODY")
        .setCheck(null)
        .appendField("Experiment steps:");
    this.setColour(230);
    this.setTooltip("Defines a FEDT experiment function");
    this.setHelpUrl("");
  }
};

Blockly.Blocks['summarize_function'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Summarize");
    this.appendValueInput("DATA")
        .setCheck(null)
        .appendField("data:");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("Call summarize function with measurement data");
  }
};

// ============================================
// CONTROL FLOW
// ============================================

Blockly.Blocks['parallel_loop'] = {
  init: function() {
    this.appendValueInput("LIST")
        .setCheck(null)
        .appendField("for")
        .appendField(new Blockly.FieldVariable("item"), "VAR")
        .appendField("in Parallel");
    this.appendStatementInput("DO")
        .setCheck(null)
        .appendField("do");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(160);
    this.setTooltip("Parallel loop - iterations can happen in any order");
  }
};

Blockly.Blocks['series_loop'] = {
  init: function() {
    this.appendValueInput("LIST")
        .setCheck(null)
        .appendField("for")
        .appendField(new Blockly.FieldVariable("item"), "VAR")
        .appendField("in Series");
    this.appendStatementInput("DO")
        .setCheck(null)
        .appendField("do");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(160);
    this.setTooltip("Series loop - iterations must happen sequentially");
  }
};

Blockly.Blocks['while_loop'] = {
  init: function() {
    this.appendValueInput("CONDITION")
        .setCheck("Boolean")
        .appendField("while");
    this.appendStatementInput("DO")
        .setCheck(null)
        .appendField("do");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(160);
    this.setTooltip("While loop");
  }
};

Blockly.Blocks['if_else'] = {
  init: function() {
    this.appendValueInput("CONDITION")
        .setCheck("Boolean")
        .appendField("if");
    this.appendStatementInput("IF_DO")
        .setCheck(null)
        .appendField("then");
    this.appendStatementInput("ELSE_DO")
        .setCheck(null)
        .appendField("else");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(160);
    this.setTooltip("If-else conditional statement");
  }
};

Blockly.Blocks['comparison'] = {
  init: function() {
    this.appendValueInput("A")
        .setCheck(null);
    this.appendDummyInput()
        .appendField(new Blockly.FieldDropdown([
          ["=", "=="],
          ["≠", "!="],
          ["<", "<"],
          [">", ">"],
          ["≤", "<="],
          ["≥", ">="]
        ]), "OP");
    this.appendValueInput("B")
        .setCheck(null);
    this.setInputsInline(true);
    this.setOutput(true, "Boolean");
    this.setColour(210);
    this.setTooltip("Compare two values");
  }
};

Blockly.Blocks['assign_variable'] = {
  init: function() {
    this.appendValueInput("VALUE")
        .setCheck(null)
        .appendField("set")
        .appendField(new Blockly.FieldVariable("var"), "VAR")
        .appendField("to");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("Assign a value to a variable");
  }
};

// ============================================
// GEOMETRY
// ============================================

Blockly.Blocks['geometry_file'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("GeometryFile")
        .appendField(new Blockly.FieldTextInput("file.stl"), "FILENAME");
    this.setOutput(true, null);
    this.setColour(180);
    this.setTooltip("Load geometry from file");
  }
};

Blockly.Blocks['geometry_file_dynamic'] = {
  init: function() {
    this.appendValueInput("FILENAME")
        .setCheck(null)
        .appendField("GeometryFile");
    this.setOutput(true, null);
    this.setColour(180);
    this.setTooltip("Load geometry from variable filename");
  }
};

Blockly.Blocks['stl_cube'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("StlEditor.cube");
    this.appendValueInput("LENGTH")
        .setCheck("Number")
        .appendField("length:");
    this.appendValueInput("WIDTH")
        .setCheck("Number")
        .appendField("width:");
    this.appendValueInput("HEIGHT")
        .setCheck("Number")
        .appendField("height:");
    this.setInputsInline(false);
    this.setOutput(true, null);
    this.setColour(180);
    this.setTooltip("Create a cube geometry");
  }
};

Blockly.Blocks['stl_rotate'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("StlEditor.rotate");
    this.appendValueInput("GEOMETRY")
        .setCheck(null)
        .appendField("geometry:");
    this.appendValueInput("ANGLE")
        .setCheck("Number")
        .appendField("angle:");
    this.setInputsInline(false);
    this.setOutput(true, null);
    this.setColour(180);
    this.setTooltip("Rotate an STL geometry by angle degrees");
  }
};

Blockly.Blocks['svg_editor'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("SvgEditor.build_geometry");
    this.appendValueInput("FUNCTION")
        .setCheck(null)
        .appendField("function:");
    this.appendValueInput("VARS")
        .setCheck(null)
        .appendField("CAD_vars:");
    this.setInputsInline(false);
    this.setOutput(true, null);
    this.setColour(180);
    this.setTooltip("Build SVG geometry");
  }
};

Blockly.Blocks['svg_editor_design'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("SvgEditor.design");
    this.appendDummyInput()
        .appendField("file:")
        .appendField(new Blockly.FieldTextInput("design.svg"), "FILENAME");
    this.setOutput(true, null);
    this.setColour(180);
    this.setTooltip("Create parametric SVG design from file");
  }
};

Blockly.Blocks['create_rectangle'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Create Rectangle");
    this.appendValueInput("WIDTH")
        .setCheck("Number")
        .appendField("width:");
    this.appendValueInput("HEIGHT")
        .setCheck("Number")
        .appendField("height:");
    this.setInputsInline(true);
    this.setOutput(true, null);
    this.setColour(180);
    this.setTooltip("Create a rectangle SVG geometry with given width and height");
  }
};

Blockly.Blocks['create_circle'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Create Circle");
    this.appendValueInput("RADIUS")
        .setCheck("Number")
        .appendField("radius:");
    this.setInputsInline(true);
    this.setOutput(true, null);
    this.setColour(180);
    this.setTooltip("Create a circle SVG geometry with given radius");
  }
};

Blockly.Blocks['stl_modify'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("StlEditor.modify_design");
    this.appendValueInput("GEOMETRY")
        .setCheck(null)
        .appendField("geometry:");
    this.appendDummyInput()
        .appendField("modification:")
        .appendField(new Blockly.FieldTextInput("bent inlet"), "MODIFICATION_TYPE");
    this.appendValueInput("PARAM")
        .setCheck(null)
        .appendField("parameter:");
    this.setInputsInline(false);
    this.setOutput(true, null);
    this.setColour(180);
    this.setTooltip("Modify STL geometry with a parameter");
  }
};

// ============================================
// FABRICATION DEVICES
// ============================================

Blockly.Blocks['printer_fab'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("3D printer settings for")
        .appendField(new Blockly.FieldVariable("object"), "VAR");
    this.appendValueInput("GEOMETRY")
        .setCheck(null)
        .appendField("artifact:");
    this.appendValueInput("MATERIAL")
        .setCheck(null)
        .appendField("material:");
    this.appendValueInput("INFILL_PATTERN")
        .setCheck(null)
        .appendField("infill pattern:");
    this.appendValueInput("INFILL_DENSITY")
        .setCheck(null)
        .appendField("infill:");
    this.appendValueInput("BOTTOM_LINE_ANGLE")
        .setCheck(null)
        .appendField("bottom line angle:");
    this.appendValueInput("BOTTOM_LINE_WIDTH")
        .setCheck(null)
        .appendField("bottom line width:");
    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(290);
    this.setTooltip("3D print an object");
  }
};

Blockly.Blocks['laser_fab'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Laser settings for")
        .appendField(new Blockly.FieldVariable("object"), "VAR");
    this.appendValueInput("GEOMETRY")
        .setCheck(null)
        .appendField("artifact:");
    this.appendValueInput("MATERIAL")
        .setCheck(null)
        .appendField("material:");
    this.appendValueInput("COATING")
        .setCheck(null)
        .appendField("coating:");
    this.appendValueInput("FOCAL_HEIGHT")
        .setCheck(null)
        .appendField("focal height:");
    this.appendValueInput("POWER")
        .setCheck(null)
        .appendField("power:");
    this.appendValueInput("SPEED")
        .setCheck(null)
        .appendField("speed:");
    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(290);
    this.setTooltip("Laser cut/engrave an object");
  }
};

Blockly.Blocks['human_post_process'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Ask person to");
    this.appendValueInput("INSTRUCTION")
        .setCheck("String");
    this.appendValueInput("OBJECT")
        .setCheck(null)
        .appendField("save result as")
        .appendField(new Blockly.FieldVariable("processed"), "VAR");
    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(290);
    this.setTooltip("Ask a person to manually process an object");
  }
};

Blockly.Blocks['knitting_machine_knit'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Knit with machine for")
        .appendField(new Blockly.FieldVariable("knitted_object"), "VAR");
    this.appendValueInput("GEOMETRY")
        .setCheck(null)
        .appendField("pattern file:");
    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(290);
    this.setTooltip("Fabricate a knitted object using a knitting machine");
  }
};

Blockly.Blocks['loom_fab'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Weave on loom for")
        .appendField(new Blockly.FieldVariable("woven_fabric"), "VAR");
    this.appendValueInput("LOOM_TYPE")
        .setCheck(null)
        .appendField("loom type:");
    this.appendValueInput("GEOMETRY")
        .setCheck(null)
        .appendField("pattern file:");
    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(290);
    this.setTooltip("Weave a fabric using an automated loom");
  }
};

Blockly.Blocks['loom_type_selector'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("loom:")
        .appendField(new Blockly.FieldDropdown([
          ["SPEERLoom", "SPEERLoom"],
          ["Jacq3G Loom", "Jacq3GLoom"],
          ["Albaugh Loom", "AlbaughLoom"],
          ["Ashford Loom", "AshfordLoom"],
          ["TC2 Loom", "TC2Loom"]
        ]), "LOOM_TYPE");
    this.setOutput(true, null);
    this.setColour(230);
    this.setTooltip("Select a loom type");
  }
};

Blockly.Blocks['human_confirm'] = {
  init: function() {
    this.appendValueInput("QUESTION")
        .setCheck("String")
        .appendField("set")
        .appendField(new Blockly.FieldVariable("satisfied"), "VAR")
        .appendField("= ask user:");
    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(290);
    this.setTooltip("Prompt user for yes/no confirmation");
  }
};

Blockly.Blocks['human_judge'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Ask person to measure");
    this.appendValueInput("ASPECT")
        .setCheck("String");
    this.appendValueInput("OBJECT")
        .setCheck(null)
        .appendField("of");
    this.appendDummyInput()
        .appendField("record in")
        .appendField(new Blockly.FieldVariable("measurements"), "MEASUREMENTS");
    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(290);
    this.setTooltip("Ask a person to measure or evaluate a specific aspect");
  }
};

// ============================================
// MEASUREMENTS
// ============================================

Blockly.Blocks['batch_measurements'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Create measurement log")
        .appendField(new Blockly.FieldVariable("measurements"), "VAR")
        .appendField("(batch)");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(20);
    this.setTooltip("Create a batch measurement log to record results after fabrication");
  }
};

Blockly.Blocks['immediate_measurements'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Create measurement log")
        .appendField(new Blockly.FieldVariable("measurements"), "VAR")
        .appendField("(immediate)");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(20);
    this.setTooltip("Create an immediate measurement log to record results during fabrication");
  }
};

Blockly.Blocks['measure_size'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Measure size");
    this.appendDummyInput()
        .appendField("of:")
        .appendField(new Blockly.FieldVariable("object"), "OBJECT");
    this.appendDummyInput()
        .appendField("dimension:")
        .appendField(new Blockly.FieldTextInput("length_mm"), "DIMENSION");
    this.appendDummyInput()
        .appendField("add to:")
        .appendField(new Blockly.FieldVariable("measurements"), "MEASUREMENTS");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(20);
    this.setTooltip("Measure the size of an object using calipers");
  }
};

Blockly.Blocks['measure_weight'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Measure weight");
    this.appendDummyInput()
        .appendField("of:")
        .appendField(new Blockly.FieldVariable("object"), "OBJECT");
    this.appendDummyInput()
        .appendField("label:")
        .appendField(new Blockly.FieldTextInput("weight_grams"), "LABEL");
    this.appendDummyInput()
        .appendField("add to:")
        .appendField(new Blockly.FieldVariable("measurements"), "MEASUREMENTS");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(20);
    this.setTooltip("Measure the weight of an object using a scale");
  }
};

Blockly.Blocks['measure_time'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Measure time");
    this.appendDummyInput()
        .appendField("of:")
        .appendField(new Blockly.FieldVariable("object"), "OBJECT");
    this.appendDummyInput()
        .appendField("label:")
        .appendField(new Blockly.FieldTextInput("duration_seconds"), "LABEL");
    this.appendDummyInput()
        .appendField("add to:")
        .appendField(new Blockly.FieldVariable("measurements"), "MEASUREMENTS");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(20);
    this.setTooltip("Measure the duration of a process using a stopwatch");
  }
};

Blockly.Blocks['take_picture'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Take picture");
    this.appendDummyInput()
        .appendField("of:")
        .appendField(new Blockly.FieldVariable("object"), "OBJECT");
    this.appendDummyInput()
        .appendField("label:")
        .appendField(new Blockly.FieldTextInput("photo"), "LABEL");
    this.appendDummyInput()
        .appendField("add to:")
        .appendField(new Blockly.FieldVariable("measurements"), "MEASUREMENTS");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(20);
    this.setTooltip("Take a picture of an object");
  }
};

Blockly.Blocks['measure_airflow'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Measure airflow");
    this.appendDummyInput()
        .appendField("of:")
        .appendField(new Blockly.FieldVariable("object"), "OBJECT");
    this.appendValueInput("LABEL")
        .setCheck("String")
        .appendField("label:");
    this.appendDummyInput()
        .appendField("add to:")
        .appendField(new Blockly.FieldVariable("measurements"), "MEASUREMENTS");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(20);
    this.setTooltip("Measure airflow using an anemometer");
  }
};

Blockly.Blocks['measure_resistance'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Measure resistance");
    this.appendDummyInput()
        .appendField("of:")
        .appendField(new Blockly.FieldVariable("object"), "OBJECT");
    this.appendDummyInput()
        .appendField("label:")
        .appendField(new Blockly.FieldTextInput("resistance"), "LABEL");
    this.appendDummyInput()
        .appendField("add to:")
        .appendField(new Blockly.FieldVariable("measurements"), "MEASUREMENTS");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(20);
    this.setTooltip("Measure electrical resistance using a multimeter");
  }
};

Blockly.Blocks['measure_angle'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Measure angle");
    this.appendDummyInput()
        .appendField("of:")
        .appendField(new Blockly.FieldVariable("object"), "OBJECT");
    this.appendDummyInput()
        .appendField("label:")
        .appendField(new Blockly.FieldTextInput("bend_angle_degrees"), "LABEL");
    this.appendDummyInput()
        .appendField("add to:")
        .appendField(new Blockly.FieldVariable("measurements"), "MEASUREMENTS");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(20);
    this.setTooltip("Measure angle using a protractor");
  }
};

Blockly.Blocks['measure_truefalse'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Measure true/false");
    this.appendDummyInput()
        .appendField("of:")
        .appendField(new Blockly.FieldVariable("object"), "OBJECT");
    this.appendDummyInput()
        .appendField("question:")
        .appendField(new Blockly.FieldTextInput("condition_met"), "LABEL");
    this.appendDummyInput()
        .appendField("add to:")
        .appendField(new Blockly.FieldVariable("measurements"), "MEASUREMENTS");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(20);
    this.setTooltip("Measure a true/false condition");
  }
};

Blockly.Blocks['measure_pressure'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Measure pressure");
    this.appendDummyInput()
        .appendField("of:")
        .appendField(new Blockly.FieldVariable("object"), "OBJECT");
    this.appendDummyInput()
        .appendField("label:")
        .appendField(new Blockly.FieldTextInput("pressure_psi"), "LABEL");
    this.appendDummyInput()
        .appendField("add to:")
        .appendField(new Blockly.FieldVariable("measurements"), "MEASUREMENTS");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(20);
    this.setTooltip("Measure pressure using a pressure sensor");
  }
};

// ============================================
// INSTRUCTIONS
// ============================================

Blockly.Blocks['instruction'] = {
  init: function() {
    this.appendValueInput("TEXT")
        .setCheck("String")
        .appendField("instruction");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(210);
    this.setTooltip("Add a manual instruction");
  }
};

Blockly.Blocks['measure_custom'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Measure (custom)");
    this.appendDummyInput()
        .appendField("sample:")
        .appendField(new Blockly.FieldVariable("sample"), "OBJECT");
    this.appendDummyInput()
        .appendField("feature:")
        .appendField(new Blockly.FieldTextInput("print_quality"), "FEATURE");
    this.appendDummyInput()
        .appendField("add to:")
        .appendField(new Blockly.FieldVariable("measurements"), "MEASUREMENTS");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(20);
    this.setTooltip("Record a custom measurement or observation. User can define any feature to measure.");
  }
};

// ============================================
// ADDITIONAL HELPERS
// ============================================

Blockly.Blocks['range_block'] = {
  init: function() {
    this.appendValueInput("START")
        .setCheck("Number")
        .appendField("range from");
    this.appendValueInput("END")
        .setCheck("Number")
        .appendField("to");
    this.setInputsInline(true);
    this.setOutput(true, "Array");
    this.setColour(160);
    this.setTooltip("Create a range of numbers");
  }
};

Blockly.Blocks['arange_block'] = {
  init: function() {
    this.appendValueInput("START")
        .setCheck("Number")
        .appendField("arange from");
    this.appendValueInput("END")
        .setCheck("Number")
        .appendField("to");
    this.appendValueInput("STEP")
        .setCheck("Number")
        .appendField("step");
    this.setInputsInline(true);
    this.setOutput(true, "Array");
    this.setColour(160);
    this.setTooltip("Create a numpy arange");
  }
};

Blockly.Blocks['shuffle_block'] = {
  init: function() {
    this.appendValueInput("LIST")
        .setCheck(null)
        .appendField("shuffle");
    this.setInputsInline(true);
    this.setOutput(true, "Array");
    this.setColour(160);
    this.setTooltip("Randomly shuffle a list (returns shuffled copy)");
  }
};

Blockly.Blocks['random_choice'] = {
  init: function() {
    this.appendValueInput("LIST")
        .setCheck(null)
        .appendField("random choice from");
    this.setInputsInline(true);
    this.setOutput(true, null);
    this.setColour(160);
    this.setTooltip("Pick a random element from a list (like random.choice())");
  }
};

Blockly.Blocks['list_multiply'] = {
  init: function() {
    this.appendValueInput("LIST")
        .setCheck(null);
    this.appendDummyInput()
        .appendField("×");
    this.appendValueInput("COUNT")
        .setCheck("Number");
    this.setInputsInline(true);
    this.setOutput(true, "Array");
    this.setColour(260);
    this.setTooltip("Repeat a list N times (e.g., [1,2] × 3 = [1,2,1,2,1,2])");
  }
};

Blockly.Blocks['list_concatenate'] = {
  init: function() {
    this.appendValueInput("LIST1")
        .setCheck(null);
    this.appendDummyInput()
        .appendField("+");
    this.appendValueInput("LIST2")
        .setCheck(null);
    this.setInputsInline(true);
    this.setOutput(true, "Array");
    this.setColour(260);
    this.setTooltip("Combine two lists");
  }
};

Blockly.Blocks['enumerate_block'] = {
  init: function() {
    this.appendValueInput("LIST")
        .setCheck(null)
        .appendField("enumerate");
    this.setInputsInline(true);
    this.setOutput(true, "Array");
    this.setColour(260);
    this.setTooltip("Create (index, value) pairs from a list");
  }
};

Blockly.Blocks['list_get_index'] = {
  init: function() {
    this.appendValueInput("LIST")
        .setCheck(null);
    this.appendDummyInput()
        .appendField("[");
    this.appendValueInput("INDEX")
        .setCheck("Number");
    this.appendDummyInput()
        .appendField("]");
    this.setInputsInline(true);
    this.setOutput(true, null);
    this.setColour(260);
    this.setTooltip("Get element at index from list/tuple (e.g., list[0])");
  }
};

// ============================================
// EXPERIMENT DESIGN (DOE)
// ============================================

Blockly.Blocks['define_factor'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Define factor:")
        .appendField(new Blockly.FieldTextInput("temperature"), "NAME");
    this.appendValueInput("LEVELS")
        .setCheck(null)
        .appendField("test these values:");
    this.appendDummyInput()
        .appendField("test order:")
        .appendField(new Blockly.FieldDropdown([
          ["Parallel", "PARALLEL"],
          ["Series", "SERIES"]
        ]), "ITERATION_TYPE");
    this.appendDummyInput()
        .appendField("(Optional) for each value above,");
    this.appendStatementInput("NESTED_FACTORS")
        .setCheck(null)
        .appendField("nest these factors:");
    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(345);
    this.setTooltip("Define an experimental factor with its levels. Parallel means tests can run in any order. Series means tests must run sequentially. Optionally nest other factors to create hierarchical designs.");
  }
};

Blockly.Blocks['full_factorial'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Full Factorial Design")
        .appendField(new Blockly.FieldVariable("design"), "VAR");
    this.appendStatementInput("FACTORS")
        .setCheck(null)
        .appendField("factors:");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(345);
    this.setTooltip("Full factorial design - tests all combinations of factor levels");
  }
};

Blockly.Blocks['run_for_each'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("for each")
        .appendField(new Blockly.FieldVariable("run"), "VAR")
        .appendField("in design")
        .appendField(new Blockly.FieldVariable("design"), "DESIGN");
    this.appendDummyInput()
        .appendField("order:")
        .appendField(new Blockly.FieldDropdown([
          ["Parallel", "PARALLEL"],
          ["Series", "SERIES"],
          ["Random", "RANDOM"]
        ]), "ORDER");
    this.appendStatementInput("DO")
        .setCheck(null)
        .appendField("do");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(345);
    this.setTooltip("Run the experiment workflow for each run in the design");
  }
};

Blockly.Blocks['get_factor_value'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("get factor")
        .appendField(new Blockly.FieldTextInput("temperature"), "FACTOR_NAME")
        .appendField("from")
        .appendField(new Blockly.FieldVariable("run"), "RUN_VAR");
    this.setOutput(true, null);
    this.setColour(345);
    this.setTooltip("Get the value of a factor for the current run");
  }
};

// ============================================
// Human-centered vocabulary blocks
// ============================================

Blockly.Blocks['for_each_iteration'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("for each iteration in")
        .appendField(new Blockly.FieldVariable("design"), "DESIGN");
    this.appendDummyInput()
        .appendField("(current iteration →")
        .appendField(new Blockly.FieldVariable("iteration"), "VAR")
        .appendField(")");
    this.appendDummyInput()
        .appendField("order:")
        .appendField(new Blockly.FieldDropdown([
          ["Parallel", "PARALLEL"],
          ["Series", "SERIES"],
          ["Random", "RANDOM"]
        ]), "ORDER");
    this.appendStatementInput("DO")
        .setCheck(null)
        .appendField("do");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(345);
    this.setTooltip("Execute the workflow for each iteration of the experimental design. Each iteration represents one unique combination of factor levels.");
  }
};

Blockly.Blocks['observe_outcome'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Observe outcome");
    this.appendDummyInput()
        .appendField("type:")
        .appendField(new Blockly.FieldDropdown([
          ["weight", "WEIGHT"],
          ["size", "SIZE"],
          ["time", "TIME"],
          ["picture", "PICTURE"]
        ]), "TYPE");
    this.appendDummyInput()
        .appendField("sample:")
        .appendField(new Blockly.FieldVariable("sample"), "OBJECT");
    this.appendDummyInput()
        .appendField("outcome:")
        .appendField(new Blockly.FieldTextInput("breaking_force"), "LABEL");
    this.appendDummyInput()
        .appendField("add to:")
        .appendField(new Blockly.FieldVariable("measurements"), "MEASUREMENTS");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(20);
    this.setTooltip("Record an experimental observation. Select the type of measurement (weight in g, size in mm, time in s, or picture).");
  }
};

// ============================================
// Iteration composite block
// ============================================

Blockly.Blocks['iteration_block'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Experiment steps:");
    this.appendStatementInput("FACTORS")
        .setCheck(null)
        .appendField("1. Define factors:");
    this.appendStatementInput("FABRICATE")
        .setCheck(null)
        .appendField("2. Fabricate:");
    this.appendStatementInput("MEASURE")
        .setCheck(null)
        .appendField("3. Measure:");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(345);
    this.setTooltip("A structured experiment template: define your experimental factors with their iteration types, then fabricate and measure for each combination.");
  }
};

// ============================================
// Facade blocks: Fabrication (human-centered)
// ============================================

Blockly.Blocks['fabricate_3d_print'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("3D Print")
        .appendField(new Blockly.FieldVariable("sample"), "VAR");
    this.appendValueInput("GEOMETRY")
        .setCheck(null)
        .appendField("shape:");
    this.appendValueInput("MATERIAL")
        .setCheck(null)
        .appendField("material:");
    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour('#8B6F8B');
    this.setTooltip("3D print a sample. Specify the shape to print and the material to use. Machine-specific settings (infill, density) are configured separately.");
  }
};

Blockly.Blocks['fabricate_laser_cut'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Laser Cut")
        .appendField(new Blockly.FieldVariable("sample"), "VAR");
    this.appendValueInput("GEOMETRY")
        .setCheck(null)
        .appendField("shape:");
    this.appendValueInput("MATERIAL")
        .setCheck(null)
        .appendField("material:");
    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour('#8B6F8B');
    this.setTooltip("Laser cut a sample. Specify the shape and material. Machine-specific settings (power, speed) are configured separately.");
  }
};

Blockly.Blocks['configure_printer'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("\u2699 Printer settings for")
        .appendField(new Blockly.FieldVariable("sample"), "OBJECT");
    this.appendValueInput("INFILL_PATTERN")
        .setCheck(null)
        .appendField("infill pattern:");
    this.appendValueInput("INFILL_DENSITY")
        .setCheck(null)
        .appendField("infill density:");
    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour('#6B5B6B');
    this.setTooltip("Configure machine-specific settings for a 3D printed sample. These are execution details, not part of the experimental design.");
  }
};

Blockly.Blocks['configure_laser'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("\u2699 Laser settings for")
        .appendField(new Blockly.FieldVariable("sample"), "OBJECT");
    this.appendValueInput("POWER")
        .setCheck(null)
        .appendField("power:");
    this.appendValueInput("SPEED")
        .setCheck(null)
        .appendField("speed:");
    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour('#6B5B6B');
    this.setTooltip("Configure machine-specific settings for laser cutting. These are execution details, not part of the experimental design.");
  }
};

// ============================================
// Facade block: Manual step
// ============================================

Blockly.Blocks['manual_step'] = {
  init: function() {
    this.appendValueInput("TEXT")
        .setCheck("String")
        .appendField("Manual step:");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour('#7A8BA6');
    this.setTooltip("A manual step where the experimenter must perform an action by hand. The description will appear as an instruction during execution.");
  }
};
