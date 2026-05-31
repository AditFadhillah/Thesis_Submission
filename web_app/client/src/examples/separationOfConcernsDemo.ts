// Separation of Concerns Demo
// Demonstrates the split between experiment structure and machine configuration:
// - iteration_block: structured 3-phase iteration (set factors → fabricate → measure)
// - fabricate_3d_print: simplified fabrication (shape + material only)
// - configure_printer: machine settings separated from experiment logic
// - instruction: human-readable process instructions
// - observe_outcome: record experimental observations

export const separationOfConcernsDemo = {
  name: 'Separation of Concerns Demo',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">tensile_strength_study</field>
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
                          <block type="text"><field name="TEXT">PETG</field></block>
                        </value>
                      </block>
                    </value>
                <statement name="NESTED_FACTORS">
                  <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">layer_height</field>
                        <value name="LEVELS">
                          <block type="lists_create_with">
                            <mutation items="2"></mutation>
                            <value name="ADD0">
                              <block type="math_number"><field name="NUM">0.2</field></block>
                            </value>
                            <value name="ADD1">
                              <block type="math_number"><field name="NUM">0.3</field></block>
                            </value>
                          </block>
                        </value>
                      </block>
                </statement>
              </block>
                </statement>
            <statement name="FABRICATE">
                  <block type="fabricate_3d_print">
                    <field name="VAR">sample</field>
                    <value name="GEOMETRY">
                      <block type="stl_cube">
                        <value name="LENGTH"><block type="math_number"><field name="NUM">80</field></block></value>
                        <value name="WIDTH"><block type="math_number"><field name="NUM">10</field></block></value>
                        <value name="HEIGHT"><block type="math_number"><field name="NUM">4</field></block></value>
                      </block>
                    </value>
                    <value name="MATERIAL">
                      <block type="variables_get">
                        <field name="VAR">material</field>
                      </block>
                    </value>
                    <next>
                      <block type="configure_printer">
                        <field name="OBJECT">sample</field>
                        <value name="INFILL_PATTERN">
                          <block type="text"><field name="TEXT">grid</field></block>
                        </value>
                        <value name="INFILL_DENSITY">
                          <block type="math_number"><field name="NUM">100</field></block>
                        </value>
                      </block>
                    </next>
                  </block>
                </statement>
                <statement name="MEASURE">
                  <block type="instruction">
                    <value name="TEXT">
                      <block type="text"><field name="TEXT">Place sample in tensile tester and pull until break</field></block>
                    </value>
                    <next>
                      <block type="observe_outcome">
                        <field name="TYPE">WEIGHT</field>
                        <field name="LABEL">tensile_strength</field>
                        <field name="MEASUREMENTS">results</field>
                        <field name="OBJECT">sample</field>
                        <next>
                          <block type="observe_outcome">
                            <field name="TYPE">WEIGHT</field>
                            <field name="LABEL">elongation_at_break</field>
                            <field name="MEASUREMENTS">results</field>
                            <field name="OBJECT">sample</field>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </statement>
                <next>
                  <block type="summarize_function">
                    <field name="VAR">results</field>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </next>
      </block>
    </statement>
  </block>
</xml>`
};
