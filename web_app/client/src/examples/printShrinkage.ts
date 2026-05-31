// Print Shrinkage Test - Tests dimensional accuracy across different infill patterns

export const printShrinkage = {
  name: 'Print Shrinkage Test',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">test_print_shrinkage</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">shrinkage_measurements</field>
        <next>
          <block type="parallel_loop">
            <field name="VAR">infill_pattern</field>
            <value name="LIST">
              <block type="lists_create_with">
                <mutation items="3"></mutation>
                <value name="ADD0">
                  <block type="text">
                    <field name="TEXT">honeycomb</field>
                  </block>
                </value>
                <value name="ADD1">
                  <block type="text">
                    <field name="TEXT">triangles</field>
                  </block>
                </value>
                <value name="ADD2">
                  <block type="text">
                    <field name="TEXT">grid</field>
                  </block>
                </value>
              </block>
            </value>
            <statement name="DO">
              <block type="parallel_loop">
                <field name="VAR">repetition</field>
                <value name="LIST">
                  <block type="range_block">
                    <value name="START">
                      <block type="math_number">
                        <field name="NUM">0</field>
                      </block>
                    </value>
                    <value name="END">
                      <block type="math_number">
                        <field name="NUM">5</field>
                      </block>
                    </value>
                  </block>
                </value>
                <statement name="DO">
                  <block type="printer_fab">
                    <field name="VAR">fabbed_object</field>
                    <value name="GEOMETRY">
                      <block type="geometry_file">
                        <field name="FILENAME">expt_stls/cube.stl</field>
                      </block>
                    </value>
                    <value name="MATERIAL">
                      <block type="text"><field name="TEXT">PLA</field></block>
                    </value>
                    <value name="INFILL_PATTERN">
                      <block type="text"><field name="TEXT">honeycomb</field></block>
                    </value>
                    <value name="INFILL_DENSITY">
                      <block type="math_number"><field name="NUM">20</field></block>
                    </value>
                    <next>
                      <block type="measure_size">
                        <field name="DIMENSION">x-axis</field>
                        <field name="MEASUREMENTS">shrinkage_measurements</field>
                        <field name="OBJECT">fabbed_object</field>
                        <next>
                          <block type="measure_size">
                            <field name="DIMENSION">y-axis</field>
                            <field name="MEASUREMENTS">shrinkage_measurements</field>
                            <field name="OBJECT">fabbed_object</field>
                            <next>
                              <block type="measure_size">
                                <field name="DIMENSION">z-axis</field>
                                <field name="MEASUREMENTS">shrinkage_measurements</field>
                                <field name="OBJECT">fabbed_object</field>
                              </block>
                            </next>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </statement>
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
