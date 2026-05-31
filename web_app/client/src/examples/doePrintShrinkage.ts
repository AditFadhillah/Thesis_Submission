// DOE Print Shrinkage Test - Full factorial design testing material × infill density
// Demonstrates the DOE model: factors, design strategy, run loop, and factor value access

export const doePrintShrinkage = {
  name: 'DOE: Print Shrinkage',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">test_print_shrinkage_doe</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">measurements</field>
        <next>
          <block type="iteration_block">
            <statement name="FACTORS">
              <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">material</field>
                    <value name="LEVELS">
                      <block type="lists_create_with">
                        <mutation items="2"></mutation>
                        <value name="ADD0">
                          <block type="text"><field name="TEXT">PLA</field></block>
                        </value>
                        <value name="ADD1">
                          <block type="text"><field name="TEXT">ABS</field></block>
                        </value>
                      </block>
                    </value>
                <statement name="NESTED_FACTORS">
                  <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">infill_density</field>
                        <value name="LEVELS">
                          <block type="lists_create_with">
                            <mutation items="3"></mutation>
                            <value name="ADD0">
                              <block type="math_number"><field name="NUM">10</field></block>
                            </value>
                            <value name="ADD1">
                              <block type="math_number"><field name="NUM">20</field></block>
                            </value>
                            <value name="ADD2">
                              <block type="math_number"><field name="NUM">30</field></block>
                            </value>
                          </block>
                        </value>
                      </block>
                </statement>
              </block>
                </statement>
            <statement name="FABRICATE">
              <block type="printer_fab">
                <field name="VAR">printed_object</field>
                <value name="GEOMETRY">
                  <block type="stl_cube">
                    <value name="LENGTH"><block type="math_number"><field name="NUM">20</field></block></value>
                    <value name="WIDTH"><block type="math_number"><field name="NUM">20</field></block></value>
                    <value name="HEIGHT"><block type="math_number"><field name="NUM">20</field></block></value>
                  </block>
                </value>
                <value name="MATERIAL">
                  <block type="variables_get">
                        <field name="VAR">material</field>
                      </block>
                </value>
                <value name="INFILL_DENSITY">
                  <block type="variables_get">
                        <field name="VAR">infill_density</field>
                      </block>
                </value>
              </block>
            </statement>
            <statement name="MEASURE">
              <block type="measure_size">
                <field name="DIMENSION">x_mm</field>
                <field name="MEASUREMENTS">measurements</field>
                <field name="OBJECT">printed_object</field>
                <next>
                  <block type="measure_size">
                    <field name="DIMENSION">y_mm</field>
                    <field name="MEASUREMENTS">measurements</field>
                    <field name="OBJECT">printed_object</field>
                    <next>
                      <block type="measure_weight">
                        <field name="LABEL">weight_g</field>
                        <field name="MEASUREMENTS">measurements</field>
                        <field name="OBJECT">printed_object</field>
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
                    <field name="VAR">measurements</field>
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
