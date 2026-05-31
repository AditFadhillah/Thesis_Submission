// Trilaterate: Placement Response - Multi-electrode capacitive sensing
// From: Trilaterate paper - testing touch localization across electrodes

export const trilateratePlacementResponse = {
  name: 'Trilaterate: Placement Response',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">placement_response</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">raw_results</field>
        <next>
          <block type="batch_measurements">
            <field name="VAR">test_values</field>
            <next>
              <block type="iteration_block">
                <statement name="FACTORS">
                  <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">participant</field>
                    <value name="LEVELS">
                      <block type="range_block">
                        <value name="START">
                          <block type="math_number"><field name="NUM">0</field></block>
                        </value>
                        <value name="END">
                          <block type="math_number"><field name="NUM">12</field></block>
                        </value>
                      </block>
                    </value>
                    <statement name="NESTED_FACTORS">
                      <block type="define_factor">
                        <field name="ITERATION_TYPE">SERIES</field>
                        <field name="NAME">electrode</field>
                        <value name="LEVELS">
                          <block type="range_block">
                            <value name="START">
                              <block type="math_number"><field name="NUM">0</field></block>
                            </value>
                            <value name="END">
                              <block type="math_number"><field name="NUM">7</field></block>
                            </value>
                          </block>
                        </value>
                      </block>
                    </statement>
                  </block>
                </statement>
                <statement name="FABRICATE">
                  <block type="printer_fab">
                    <field name="VAR">pyramid</field>
                    <value name="GEOMETRY">
                      <block type="geometry_file">
                        <field name="FILENAME">pyramid.stl</field>
                      </block>
                    </value>
                    <value name="MATERIAL">
                      <block type="text">
                        <field name="TEXT">PLA</field>
                      </block>
                    </value>
                    <value name="INFILL_PATTERN">
                      <block type="text">
                        <field name="TEXT">honeycomb</field>
                      </block>
                    </value>
                    <value name="INFILL_DENSITY">
                      <block type="math_number">
                        <field name="NUM">20</field>
                      </block>
                    </value>
                  </block>
                </statement>
                <statement name="MEASURE">
                  <block type="instruction">
                    <value name="TEXT">
                      <block type="text_join">
                        <mutation items="3"></mutation>
                        <value name="ADD0">
                          <block type="text">
                            <field name="TEXT">touch a random electrode #</field>
                          </block>
                        </value>
                        <value name="ADD1">
                          <block type="random_choice">
                            <value name="LIST">
                              <block type="range_block">
                                <value name="START">
                                  <block type="math_number"><field name="NUM">0</field></block>
                                </value>
                                <value name="END">
                                  <block type="math_number"><field name="NUM">7</field></block>
                                </value>
                              </block>
                            </value>
                          </block>
                        </value>
                        <value name="ADD2">
                          <block type="text">
                            <field name="TEXT"> on the pyramid</field>
                          </block>
                        </value>
                      </block>
                    </value>
                    <next>
                      <block type="instruction">
                        <value name="TEXT">
                          <block type="text_join">
                            <mutation items="3"></mutation>
                            <value name="ADD0">
                              <block type="text">
                                <field name="TEXT">touch electrode #</field>
                              </block>
                            </value>
                            <value name="ADD1">
                              <block type="variables_get">
                                <field name="VAR">electrode</field>
                              </block>
                            </value>
                            <value name="ADD2">
                              <block type="text">
                                <field name="TEXT"> on the pyramid</field>
                              </block>
                            </value>
                          </block>
                        </value>
                        <next>
                          <block type="assign_variable">
                            <field name="VAR">touched_pyramid</field>
                            <value name="VALUE">
                              <block type="variables_get">
                                <field name="VAR">pyramid</field>
                              </block>
                            </value>
                            <next>
                              <block type="human_judge">
                                <field name="MEASUREMENTS">raw_results</field>
                                <value name="OBJECT">
                                  <block type="variables_get">
                                    <field name="VAR">touched_pyramid</field>
                                  </block>
                                </value>
                                <value name="ASPECT">
                                  <block type="text">
                                    <field name="TEXT">capacitance (pF)</field>
                                  </block>
                                </value>
                                <next>
                                  <block type="human_judge">
                                    <field name="MEASUREMENTS">test_values</field>
                                    <value name="OBJECT">
                                      <block type="variables_get">
                                        <field name="VAR">touched_pyramid</field>
                                      </block>
                                    </value>
                                    <value name="ASPECT">
                                      <block type="text">
                                        <field name="TEXT">capacitance (pF)</field>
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
                </statement>
              </block>
            </next>
          </block>
        </next>
      </block>
    </statement>
  </block>
</xml>`
};
