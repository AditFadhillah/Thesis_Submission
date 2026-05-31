// Print Consistency Test - Test if 3D printer can produce consistent results

export const printConsistency = {
  name: 'Print Consistency Test',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">test_print_consistency</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">observations</field>
        <next>
          <block type="iteration_block">
            <statement name="FACTORS">
              <block type="define_factor">
                <field name="NAME">print_number</field>
                <field name="ITERATION_TYPE">SERIES</field>
                <value name="LEVELS">
                  <block type="range_block">
                    <value name="START">
                      <block type="math_number"><field name="NUM">1</field></block>
                    </value>
                    <value name="END">
                      <block type="math_number"><field name="NUM">6</field></block>
                    </value>
                  </block>
                </value>
              </block>
            </statement>
            <statement name="FABRICATE">
              <block type="printer_fab">
                <field name="VAR">test_cube</field>
                <value name="GEOMETRY">
                  <block type="stl_cube">
                    <value name="LENGTH">
                      <block type="math_number"><field name="NUM">20</field></block>
                    </value>
                    <value name="WIDTH">
                      <block type="math_number"><field name="NUM">20</field></block>
                    </value>
                    <value name="HEIGHT">
                      <block type="math_number"><field name="NUM">20</field></block>
                    </value>
                  </block>
                </value>
                <value name="MATERIAL">
                  <block type="text"><field name="TEXT">PLA</field></block>
                </value>
              </block>
            </statement>
            <statement name="MEASURE">
              <block type="instruction">
                <value name="TEXT">
                  <block type="text"><field name="TEXT">Inspect the printed cube for quality issues</field></block>
                </value>
                <next>
                  <block type="measure_custom">
                    <field name="OBJECT">test_cube</field>
                    <field name="FEATURE">surface_quality</field>
                    <field name="MEASUREMENTS">observations</field>
                    <next>
                      <block type="measure_custom">
                        <field name="OBJECT">test_cube</field>
                        <field name="FEATURE">dimensional_accuracy</field>
                        <field name="MEASUREMENTS">observations</field>
                        <next>
                          <block type="measure_custom">
                            <field name="OBJECT">test_cube</field>
                            <field name="FEATURE">layer_adhesion</field>
                            <field name="MEASUREMENTS">observations</field>
                            <next>
                              <block type="measure_size">
                                <field name="DIMENSION">width_mm</field>
                                <field name="MEASUREMENTS">observations</field>
                                <field name="OBJECT">test_cube</field>
                                <next>
                                  <block type="measure_size">
                                    <field name="DIMENSION">height_mm</field>
                                    <field name="MEASUREMENTS">observations</field>
                                    <field name="OBJECT">test_cube</field>
                                  </block>
                                </next>
                              </block>
                            </next>
                          </block>
                        </next>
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
                    <field name="VAR">observations</field>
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
