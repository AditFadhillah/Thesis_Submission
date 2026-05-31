// FabHydro: Minimum Wall Thickness - Test wall strength under pressure
// From: FabHydro paper - inflatable structures

export const fabhydroMinWallSpacing = {
  name: 'FabHydro: Min Wall Thickness',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">min_wall_thickness</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">pressure_results</field>
        <next>
          <block type="iteration_block">
            <statement name="FACTORS">
              <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">orientation</field>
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
                            <field name="NUM">90</field>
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
                            <mutation items="3"></mutation>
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
                          </block>
                        </value>
                      </block>
                    </statement>
                  </block>
                </statement>
            <statement name="FABRICATE">
              <block type="variables_set">
                <field name="VAR">base_stl</field>
                <value name="VALUE">
                  <block type="geometry_file">
                    <field name="FILENAME">wall_thickness_test.stl</field>
                  </block>
                </value>
                <next>
                  <block type="variables_set">
                    <field name="VAR">rotated_stl</field>
                    <value name="VALUE">
                      <block type="stl_rotate">
                        <value name="GEOMETRY">
                          <block type="variables_get">
                            <field name="VAR">base_stl</field>
                          </block>
                        </value>
                        <value name="ANGLE">
                          <block type="variables_get">
                        <field name="VAR">orientation</field>
                      </block>
                        </value>
                      </block>
                    </value>
                    <next>
                      <block type="printer_fab">
                        <field name="VAR">fabbed_object</field>
                        <value name="GEOMETRY">
                          <block type="variables_get">
                            <field name="VAR">rotated_stl</field>
                          </block>
                        </value>
                        <value name="MATERIAL">
                          <block type="text">
                            <field name="TEXT">clear_resin</field>
                          </block>
                        </value>
                        <value name="INFILL_PATTERN">
                          <block type="text">
                            <field name="TEXT">solid</field>
                          </block>
                        </value>
                        <value name="INFILL_DENSITY">
                          <block type="math_number">
                            <field name="NUM">100</field>
                          </block>
                        </value>
                        <next>
                          <block type="instruction">
                            <value name="TEXT">
                              <block type="text">
                                <field name="TEXT">Inflate object until it ruptures</field>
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
              <block type="measure_pressure">
                <field name="OBJECT">fabbed_object</field>
                <field name="LABEL">pressure_at_rupture</field>
                <field name="MEASUREMENTS">pressure_results</field>
              </block>
            </statement>
            <next>
              <block type="summarize_function">
                <value name="DATA">
                  <block type="variables_get">
                    <field name="VAR">pressure_results</field>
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
