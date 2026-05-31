// Paint Layers Test (Original) - Faithful to demo_studies.py test_paint_layers
// Iterative paint application with human reasonableness check and coat counting

export const paintLayersOriginal = {
  name: 'Paint Layers (Original)',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">test_paint_layers</field>
    <statement name="BODY">
      <block type="laser_fab">
        <field name="VAR">flower</field>
        <value name="GEOMETRY">
          <block type="geometry_file">
            <field name="FILENAME">flower.svg</field>
          </block>
        </value>
        <value name="MATERIAL">
          <block type="text"><field name="TEXT">wood</field></block>
        </value>
        <value name="POWER">
          <block type="math_number"><field name="NUM">100</field></block>
        </value>
        <value name="SPEED">
          <block type="math_number"><field name="NUM">50</field></block>
        </value>
        <next>
          <block type="immediate_measurements">
            <field name="VAR">photos</field>
            <next>
              <block type="variables_set">
                <field name="VAR">is_reasonable</field>
                <value name="VALUE">
                  <block type="logic_boolean">
                    <field name="BOOL">FALSE</field>
                  </block>
                </value>
                <next>
                  <block type="variables_set">
                    <field name="VAR">coats_of_paint</field>
                    <value name="VALUE">
                      <block type="math_number">
                        <field name="NUM">0</field>
                      </block>
                    </value>
                    <next>
                      <block type="while_loop">
                        <value name="CONDITION">
                          <block type="logic_compare">
                            <field name="OP">EQ</field>
                            <value name="A">
                              <block type="variables_get">
                                <field name="VAR">is_reasonable</field>
                              </block>
                            </value>
                            <value name="B">
                              <block type="logic_boolean">
                                <field name="BOOL">FALSE</field>
                              </block>
                            </value>
                          </block>
                        </value>
                        <statement name="DO">
                          <block type="instruction">
                            <value name="TEXT">
                              <block type="text"><field name="TEXT">inspect the flower and decide if the paint quality is reasonable</field></block>
                            </value>
                            <next>
                              <block type="take_picture">
                                <field name="LABEL">photo</field>
                                <field name="MEASUREMENTS">photos</field>
                                <field name="OBJECT">flower</field>
                                <next>
                                  <block type="controls_if">
                                    <value name="IF0">
                                      <block type="logic_compare">
                                        <field name="OP">EQ</field>
                                        <value name="A">
                                          <block type="variables_get">
                                            <field name="VAR">is_reasonable</field>
                                          </block>
                                        </value>
                                        <value name="B">
                                          <block type="logic_boolean">
                                            <field name="BOOL">FALSE</field>
                                          </block>
                                        </value>
                                      </block>
                                    </value>
                                    <statement name="DO0">
                                      <block type="variables_set">
                                        <field name="VAR">coats_of_paint</field>
                                        <value name="VALUE">
                                          <block type="math_arithmetic">
                                            <field name="OP">ADD</field>
                                            <value name="A">
                                              <block type="variables_get">
                                                <field name="VAR">coats_of_paint</field>
                                              </block>
                                            </value>
                                            <value name="B">
                                              <block type="math_number">
                                                <field name="NUM">1</field>
                                              </block>
                                            </value>
                                          </block>
                                        </value>
                                        <next>
                                          <block type="instruction">
                                            <value name="TEXT">
                                              <block type="text"><field name="TEXT">add another coat of paint</field></block>
                                            </value>
                                          </block>
                                        </next>
                                      </block>
                                    </statement>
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
                                <field name="VAR">photos</field>
                              </block>
                            </value>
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
  </block>
</xml>`
};
