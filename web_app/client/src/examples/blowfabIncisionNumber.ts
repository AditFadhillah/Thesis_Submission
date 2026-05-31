// BlowFab: Effect of Incision Number - Compare bending with different incision counts
// From: BlowFab paper - heat-inflatable structures

export const blowfabIncisionNumber = {
  name: 'BlowFab: Effect of Incision Number',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">effect_of_incision_number</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">bend_angles</field>
        <next>
          <block type="iteration_block">
            <statement name="FACTORS">
              <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">incision_count</field>
                    <value name="LEVELS">
                      <block type="lists_create_with">
                        <mutation items="2"></mutation>
                        <value name="ADD0">
                          <block type="math_number">
                            <field name="NUM">6</field>
                          </block>
                        </value>
                        <value name="ADD1">
                          <block type="math_number">
                            <field name="NUM">12</field>
                          </block>
                        </value>
                      </block>
                    </value>
                  </block>
                </statement>
            <statement name="FABRICATE">
              <block type="printer_fab">
                <field name="VAR">blowfab_sheet</field>
                <value name="GEOMETRY">
                  <block type="geometry_file">
                    <field name="FILENAME">blowfab_bending_sample.stl</field>
                  </block>
                </value>
                <next>
                  <block type="instruction">
                    <value name="TEXT">
                      <block type="text_join">
                        <mutation items="2"></mutation>
                        <value name="ADD0">
                          <block type="text">
                            <field name="TEXT">Cut </field>
                          </block>
                        </value>
                        <value name="ADD1">
                          <block type="text_join">
                            <mutation items="2"></mutation>
                            <value name="ADD0">
                              <block type="variables_get">
                        <field name="VAR">incision_count</field>
                      </block>
                            </value>
                            <value name="ADD1">
                              <block type="text">
                                <field name="TEXT"> incisions, then heat and inflate the sample</field>
                              </block>
                            </value>
                          </block>
                        </value>
                      </block>
                    </value>
                  </block>
                </next>
              </block>
            </statement>
            <statement name="MEASURE">
              <block type="instruction">
                <value name="TEXT">
                  <block type="text"><field name="TEXT">Measure the overall bend angle using protractor</field></block>
                </value>
                <next>
                  <block type="measure_size">
                    <field name="DIMENSION">angle_degrees</field>
                    <field name="MEASUREMENTS">bend_angles</field>
                    <field name="OBJECT">blowfab_sheet</field>
                  </block>
                </next>
              </block>
            </statement>
            <next>
              <block type="summarize_function">
                <value name="DATA">
                  <block type="variables_get">
                    <field name="VAR">bend_angles</field>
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
