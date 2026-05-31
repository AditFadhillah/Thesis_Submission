// User Assembly Time Test - Measures time for users to complete assembly tasks

export const userAssemblyTime = {
  name: 'User Assembly Time',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">test_user_assembly_time</field>
    <statement name="BODY">
      <block type="immediate_measurements">
        <field name="VAR">timings</field>
        <next>
          <block type="parallel_loop">
            <field name="VAR">user</field>
            <value name="LIST">
              <block type="range_block">
                <value name="START">
                  <block type="math_number">
                    <field name="NUM">0</field>
                  </block>
                </value>
                <value name="END">
                  <block type="math_number">
                    <field name="NUM">4</field>
                  </block>
                </value>
              </block>
            </value>
            <statement name="DO">
              <block type="printer_fab">
                <field name="VAR">simple_assembly</field>
                <value name="GEOMETRY">
                  <block type="geometry_file">
                    <field name="FILENAME">simple_assembly.stl</field>
                  </block>
                </value>
                <value name="MATERIAL">
                  <block type="text"><field name="TEXT">PLA</field></block>
                </value>
                <value name="INFILL_PATTERN">
                  <block type="text"><field name="TEXT">grid</field></block>
                </value>
                <value name="INFILL_DENSITY">
                  <block type="math_number"><field name="NUM">20</field></block>
                </value>
                <next>
                  <block type="printer_fab">
                    <field name="VAR">complex_assembly</field>
                    <value name="GEOMETRY">
                      <block type="geometry_file">
                        <field name="FILENAME">complex_assembly.stl</field>
                      </block>
                    </value>
                    <value name="MATERIAL">
                      <block type="text"><field name="TEXT">PLA</field></block>
                    </value>
                    <value name="INFILL_PATTERN">
                      <block type="text"><field name="TEXT">grid</field></block>
                    </value>
                    <value name="INFILL_DENSITY">
                      <block type="math_number"><field name="NUM">20</field></block>
                    </value>
                    <next>
                      <block type="instruction">
                        <value name="TEXT">
                          <block type="text"><field name="TEXT">user solves the assembly</field></block>
                        </value>
                        <next>
                          <block type="measure_time">
                            <field name="LABEL">time to solve the assembly</field>
                            <field name="MEASUREMENTS">timings</field>
                            <field name="OBJECT">simple_assembly</field>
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
                    <field name="VAR">timings</field>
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
