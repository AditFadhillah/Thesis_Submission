// Human-Centered Demo - Uses intuitive experimental vocabulary
// This example demonstrates the higher-level abstractions:
// - "for each iteration" instead of "for each run"
// - "observe outcome" instead of "measure"
// - Clearer experimental language throughout

export const humanCenteredDemo = {
  name: 'Human-Centered Demo',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">material_strength_test</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">results</field>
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
                    <field name="NAME">infill</field>
                        <value name="LEVELS">
                          <block type="lists_create_with">
                            <mutation items="2"></mutation>
                            <value name="ADD0">
                              <block type="text"><field name="TEXT">honeycomb</field></block>
                            </value>
                            <value name="ADD1">
                              <block type="text"><field name="TEXT">grid</field></block>
                            </value>
                          </block>
                        </value>
                      </block>
                </statement>
              </block>
                </statement>
            <statement name="FABRICATE">
              <block type="printer_fab">
                <field name="VAR">sample</field>
                <value name="GEOMETRY">
                  <block type="create_rectangle">
                    <value name="WIDTH">
                      <block type="math_number"><field name="NUM">50</field></block>
                    </value>
                    <value name="HEIGHT">
                      <block type="math_number"><field name="NUM">10</field></block>
                    </value>
                  </block>
                </value>
                <value name="MATERIAL">
                  <block type="variables_get">
                        <field name="VAR">material</field>
                      </block>
                </value>
                <value name="INFILL_PATTERN">
                  <block type="variables_get">
                        <field name="VAR">infill</field>
                      </block>
                </value>
                <value name="INFILL_DENSITY">
                  <block type="math_number"><field name="NUM">20</field></block>
                </value>
              </block>
            </statement>
            <statement name="MEASURE">
              <block type="instruction">
                <value name="TEXT">
                  <block type="text"><field name="TEXT">Apply load until sample breaks</field></block>
                </value>
                <next>
                  <block type="observe_outcome">
                    <field name="TYPE">WEIGHT</field>
                    <field name="LABEL">breaking_force</field>
                    <field name="MEASUREMENTS">results</field>
                    <field name="OBJECT">sample</field>
                  </block>
                </next>
              </block>
            </statement>
            <next>
              <block type="summarize_function">
                <value name="DATA">
                  <block type="variables_get">
                    <field name="VAR">results</field>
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
