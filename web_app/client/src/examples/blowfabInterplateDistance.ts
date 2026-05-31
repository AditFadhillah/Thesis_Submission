// BlowFab: Effect of Interplate Distance - Study how plate spacing affects vertical bending
// From: BlowFab paper - inflatable structures from laser-cut sheets

export const blowfabInterplateDistance = {
  name: 'BlowFab: Interplate Distance',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">effect_of_interplate_distance</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">results</field>
        <next>
          <block type="iteration_block">
            <statement name="FACTORS">
              <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">distance_mm</field>
                    <value name="LEVELS">
                      <block type="lists_create_with">
                        <mutation items="2"></mutation>
                        <value name="ADD0">
                          <block type="math_number">
                            <field name="NUM">0</field>
                          </block>
                        </value>
                        <value name="ADD1">
                          <block type="math_number">
                            <field name="NUM">30</field>
                          </block>
                        </value>
                      </block>
                    </value>
                    <statement name="NESTED_FACTORS">
                      <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">repetition</field>
                        <value name="LEVELS">
                          <block type="lists_create_with">
                            <mutation items="5"></mutation>
                            <value name="ADD0">
                              <block type="math_number">
                                <field name="NUM">1</field>
                              </block>
                            </value>
                            <value name="ADD1">
                              <block type="math_number">
                                <field name="NUM">2</field>
                              </block>
                            </value>
                            <value name="ADD2">
                              <block type="math_number">
                                <field name="NUM">3</field>
                              </block>
                            </value>
                            <value name="ADD3">
                              <block type="math_number">
                                <field name="NUM">4</field>
                              </block>
                            </value>
                            <value name="ADD4">
                              <block type="math_number">
                                <field name="NUM">5</field>
                              </block>
                            </value>
                          </block>
                        </value>
                      </block>
                    </statement>
                  </block>
                </statement>
            <statement name="FABRICATE">
              <block type="instruction">
                <value name="TEXT">
                  <block type="text_join">
                    <mutation items="3"></mutation>
                    <value name="ADD0">
                      <block type="text">
                        <field name="TEXT">Place polycarbonate sheets in laser bed with spacing: </field>
                      </block>
                    </value>
                    <value name="ADD1">
                      <block type="variables_get">
                        <field name="VAR">distance_mm</field>
                      </block>
                    </value>
                    <value name="ADD2">
                      <block type="text">
                        <field name="TEXT">mm</field>
                      </block>
                    </value>
                  </block>
                </value>
                <next>
                  <block type="laser_fab">
                    <field name="VAR">polycarbonate_sheet</field>
                    <value name="GEOMETRY">
                      <block type="svg_editor_design">
                        <field name="FILENAME">blowfab_interplate.svg</field>
                      </block>
                    </value>
                    <value name="MATERIAL">
                      <block type="text">
                        <field name="TEXT">polycarbonate</field>
                      </block>
                    </value>
                    <value name="POWER">
                      <block type="math_number">
                        <field name="NUM">100</field>
                      </block>
                    </value>
                    <value name="SPEED">
                      <block type="math_number">
                        <field name="NUM">50</field>
                      </block>
                    </value>
                    <next>
                      <block type="human_post_process">
                        <field name="VAR">heated_sheet</field>
                        <value name="OBJECT">
                          <block type="variables_get">
                            <field name="VAR">polycarbonate_sheet</field>
                          </block>
                        </value>
                        <value name="INSTRUCTION">
                          <block type="text">
                            <field name="TEXT">Heat with heat gun until pliable</field>
                          </block>
                        </value>
                        <next>
                          <block type="human_post_process">
                            <field name="VAR">inflated_object</field>
                            <value name="OBJECT">
                              <block type="variables_get">
                                <field name="VAR">heated_sheet</field>
                              </block>
                            </value>
                            <value name="INSTRUCTION">
                              <block type="text">
                                <field name="TEXT">Inject air to inflate the object</field>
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
            <statement name="MEASURE">
              <block type="measure_angle">
                <field name="OBJECT">inflated_object</field>
                <field name="LABEL">overall_bend_degrees</field>
                <field name="MEASUREMENTS">results</field>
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
