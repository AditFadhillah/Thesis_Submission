// Paint Layers Test (DOE) - Partial implementation showing iterative paint application
// Note: Pre-defines max 10 layers (DOE constraint), but allows early termination via user feedback

export const paintLayersDOE = {
  name: 'Paint Layers (DOE)',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">test_paint_layers_doe</field>
    <statement name="BODY">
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
              <block type="iteration_block">
                <statement name="FACTORS">
              <block type="define_factor">
                <field name="ITERATION_TYPE">SERIES</field>
                <field name="NAME">paint_layer</field>
                <value name="LEVELS">
                  <block type="range_block">
                    <value name="END">
                      <block type="math_number"><field name="NUM">10</field></block>
                    </value>
                  </block>
                </value>
              </block>
            </statement>
            <statement name="FABRICATE">
              <block type="controls_if">
                <value name="IF0">
                  <block type="logic_negate">
                    <value name="BOOL">
                      <block type="variables_get">
                        <field name="VAR">is_reasonable</field>
                      </block>
                    </value>
                  </block>
                </value>
                <statement name="DO0">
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
                      <block type="variables_set">
                        <field name="VAR">coat_counter</field>
                        <value name="VALUE">
                          <block type="math_number"><field name="NUM">0</field></block>
                        </value>
                        <next>
                          <block type="while_loop">
                            <value name="CONDITION">
                              <block type="logic_compare">
                                <field name="OP">LT</field>
                                <value name="A">
                                  <block type="variables_get">
                                    <field name="VAR">coat_counter</field>
                                  </block>
                                </value>
                                <value name="B">
                                  <block type="variables_get">
                                    <field name="VAR">paint_layer</field>
                                  </block>
                                </value>
                              </block>
                            </value>
                            <statement name="DO">
                              <block type="variables_set">
                                <field name="VAR">coat_counter</field>
                                <value name="VALUE">
                                  <block type="math_arithmetic">
                                    <field name="OP">ADD</field>
                                    <value name="A">
                                      <block type="variables_get">
                                        <field name="VAR">coat_counter</field>
                                      </block>
                                    </value>
                                    <value name="B">
                                      <block type="math_number"><field name="NUM">1</field></block>
                                    </value>
                                  </block>
                                </value>
                                <next>
                                  <block type="human_post_process">
                                    <field name="VAR">flower</field>
                                    <value name="INSTRUCTION">
                                      <block type="text_join">
                                        <mutation items="2"></mutation>
                                        <value name="ADD0">
                                          <block type="text">
                                            <field name="TEXT">add coat of paint #</field>
                                          </block>
                                        </value>
                                        <value name="ADD1">
                                          <block type="variables_get">
                                            <field name="VAR">coat_counter</field>
                                          </block>
                                        </value>
                                      </block>
                                    </value>
                                    <value name="OBJECT">
                                      <block type="variables_get">
                                        <field name="VAR">flower</field>
                                      </block>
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
              </block>
            </statement>
            <statement name="MEASURE">
              <block type="controls_if">
                <value name="IF0">
                  <block type="logic_negate">
                    <value name="BOOL">
                      <block type="variables_get">
                        <field name="VAR">is_reasonable</field>
                      </block>
                    </value>
                  </block>
                </value>
                <statement name="DO0">
                  <block type="take_picture">
                    <field name="LABEL">photo</field>
                    <field name="MEASUREMENTS">photos</field>
                    <field name="OBJECT">flower</field>
                    <next>
                      <block type="human_confirm">
                        <field name="VAR">is_reasonable</field>
                        <value name="QUESTION">
                          <block type="text">
                            <field name="TEXT">is the paint coverage reasonable?</field>
                          </block>
                        </value>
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
    </statement>
  </block>
</xml>`
};
