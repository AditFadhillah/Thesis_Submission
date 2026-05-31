// Print Shrinkage Test (DOE) - Tests infill pattern × repetition effects on dimensional accuracy

export const printShrinkageDOE = {
  name: 'Print Shrinkage (DOE)',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">test_print_shrinkage_doe</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">shrinkage_measurements</field>
        <next>
          <block type="iteration_block">
            <statement name="FACTORS">
              <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">infill_pattern</field>
                    <value name="LEVELS">
                      <block type="lists_create_with">
                        <mutation items="3"></mutation>
                        <value name="ADD0">
                          <block type="text"><field name="TEXT">honeycomb</field></block>
                        </value>
                        <value name="ADD1">
                          <block type="text"><field name="TEXT">triangles</field></block>
                        </value>
                        <value name="ADD2">
                          <block type="text"><field name="TEXT">grid</field></block>
                        </value>
                      </block>
                    </value>
                <statement name="NESTED_FACTORS">
                  <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">repetition</field>
                        <value name="LEVELS">
                          <block type="range_block">
                            <value name="END">
                              <block type="math_number"><field name="NUM">5</field></block>
                            </value>
                          </block>
                        </value>
                      </block>
                </statement>
              </block>
                </statement>
            <statement name="FABRICATE">
              <block type="printer_fab">
                <field name="VAR">test_cube</field>
                <value name="GEOMETRY">
                  <block type="geometry_file">
                    <field name="FILENAME">expt_stls/cube.stl</field>
                  </block>
                </value>
                <value name="INFILL_PATTERN">
                  <block type="variables_get">
                        <field name="VAR">infill_pattern</field>
                      </block>
                </value>
                <value name="INFILL_DENSITY">
                  <block type="math_number"><field name="NUM">20</field></block>
                </value>
              </block>
            </statement>
            <statement name="MEASURE">
              <block type="measure_size">
                <field name="DIMENSION">x_axis_mm</field>
                <field name="MEASUREMENTS">shrinkage_measurements</field>
                <field name="OBJECT">test_cube</field>
                <next>
                  <block type="measure_size">
                    <field name="DIMENSION">y_axis_mm</field>
                    <field name="MEASUREMENTS">shrinkage_measurements</field>
                    <field name="OBJECT">test_cube</field>
                    <next>
                      <block type="measure_size">
                        <field name="DIMENSION">z_axis_mm</field>
                        <field name="MEASUREMENTS">shrinkage_measurements</field>
                        <field name="OBJECT">test_cube</field>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </statement>
            <next>
              <block type="summarize_function">
                <value name="DATA">
                  <block type="variables_get">
                    <field name="VAR">shrinkage_measurements</field>
                  </block>
                </value>
              </block>
            </next>
          </block>
        </next>
      </block>
    </statement>
  </block>
</xml>`
};
