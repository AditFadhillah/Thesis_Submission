// G-ID: Materials and Lighting Thicknesses - Study filament color and light intensity effects
// From: G-ID paper - identifying 3D prints by internal structures

export const gidMaterialsLighting = {
  name: 'G-ID: Materials & Lighting',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">materials_lighting_thicknesses</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">lighted_photos</field>
        <next>
          <block type="variables_set">
            <field name="VAR">bottom_line_angles</field>
            <value name="VALUE">
              <block type="arange_block">
                <value name="START">
                  <block type="math_number"><field name="NUM">0</field></block>
                </value>
                <value name="END">
                  <block type="math_number"><field name="NUM">180</field></block>
                </value>
                <value name="STEP">
                  <block type="math_number"><field name="NUM">30</field></block>
                </value>
              </block>
            </value>
            <next>
              <block type="variables_set">
                <field name="VAR">bottom_line_widths</field>
                <value name="VALUE">
                  <block type="arange_block">
                    <value name="START">
                      <block type="math_number"><field name="NUM">0.35</field></block>
                    </value>
                    <value name="END">
                      <block type="math_number"><field name="NUM">0.60</field></block>
                    </value>
                    <value name="STEP">
                      <block type="math_number"><field name="NUM">0.05</field></block>
                    </value>
                  </block>
                </value>
                <next>
                  <block type="iteration_block">
                    <statement name="FACTORS">
              <block type="define_factor">
                <field name="ITERATION_TYPE">PARALLEL</field>
                <field name="NAME">filament_color</field>
                <value name="LEVELS">
                  <block type="lists_create_with">
                    <mutation items="8"></mutation>
                    <value name="ADD0">
                      <block type="text"><field name="TEXT">red</field></block>
                    </value>
                    <value name="ADD1">
                      <block type="text"><field name="TEXT">yellow</field></block>
                    </value>
                    <value name="ADD2">
                      <block type="text"><field name="TEXT">blue</field></block>
                    </value>
                    <value name="ADD3">
                      <block type="text"><field name="TEXT">orange</field></block>
                    </value>
                    <value name="ADD4">
                      <block type="text"><field name="TEXT">green</field></block>
                    </value>
                    <value name="ADD5">
                      <block type="text"><field name="TEXT">purple</field></block>
                    </value>
                    <value name="ADD6">
                      <block type="text"><field name="TEXT">black</field></block>
                    </value>
                    <value name="ADD7">
                      <block type="text"><field name="TEXT">white</field></block>
                    </value>
                  </block>
                </value>
                <statement name="NESTED_FACTORS">
                  <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">config_id</field>
                    <value name="LEVELS">
                      <block type="range_block">
                        <value name="START">
                          <block type="math_number"><field name="NUM">0</field></block>
                        </value>
                        <value name="END">
                          <block type="math_number"><field name="NUM">6</field></block>
                        </value>
                      </block>
                    </value>
                    <statement name="NESTED_FACTORS">
                      <block type="define_factor">
                        <field name="ITERATION_TYPE">SERIES</field>
                        <field name="NAME">light_intensity</field>
                        <value name="LEVELS">
                          <block type="arange_block">
                            <value name="START">
                              <block type="math_number"><field name="NUM">0</field></block>
                            </value>
                            <value name="END">
                              <block type="math_number"><field name="NUM">500</field></block>
                            </value>
                            <value name="STEP">
                              <block type="math_number"><field name="NUM">10</field></block>
                            </value>
                          </block>
                        </value>
                      </block>
                    </statement>
                  </block>
                </statement>
              </block>
            </statement>
            <statement name="FABRICATE">
              <block type="printer_fab">
                <field name="VAR">fabbed_object</field>
                <value name="GEOMETRY">
                  <block type="geometry_file">
                    <field name="FILENAME">keycover.stl</field>
                  </block>
                </value>
                <value name="MATERIAL">
                  <block type="variables_get">
                    <field name="VAR">filament_color</field>
                  </block>
                </value>
                <value name="INFILL_PATTERN">
                  <block type="text"><field name="TEXT">grid</field></block>
                </value>
                <value name="INFILL_DENSITY">
                  <block type="math_number"><field name="NUM">20</field></block>
                </value>
                <value name="BOTTOM_LINE_ANGLE">
                  <block type="lists_getIndex">
                    <mutation statement="false" at="true"></mutation>
                    <field name="MODE">GET</field>
                    <field name="WHERE">FROM_START</field>
                    <value name="VALUE">
                      <block type="variables_get">
                        <field name="VAR">bottom_line_angles</field>
                      </block>
                    </value>
                    <value name="AT">
                      <block type="variables_get">
                        <field name="VAR">config_id</field>
                      </block>
                    </value>
                  </block>
                </value>
                <value name="BOTTOM_LINE_WIDTH">
                  <block type="lists_getIndex">
                    <mutation statement="false" at="true"></mutation>
                    <field name="MODE">GET</field>
                    <field name="WHERE">FROM_START</field>
                    <value name="VALUE">
                      <block type="variables_get">
                        <field name="VAR">bottom_line_widths</field>
                      </block>
                    </value>
                    <value name="AT">
                      <block type="variables_get">
                        <field name="VAR">config_id</field>
                      </block>
                    </value>
                  </block>
                </value>
              </block>
            </statement>
            <statement name="MEASURE">
              <block type="human_post_process">
                <field name="VAR">lit_object</field>
                <value name="OBJECT">
                  <block type="variables_get">
                    <field name="VAR">fabbed_object</field>
                  </block>
                </value>
                <value name="INSTRUCTION">
                  <block type="text_join">
                    <mutation items="2"></mutation>
                    <value name="ADD0">
                      <block type="text">
                        <field name="TEXT">Set light brightness to </field>
                      </block>
                    </value>
                    <value name="ADD1">
                      <block type="variables_get">
                        <field name="VAR">light_intensity</field>
                      </block>
                    </value>
                  </block>
                </value>
                <next>
                  <block type="take_picture">
                    <field name="OBJECT">lit_object</field>
                    <field name="LABEL">bottom</field>
                    <field name="MEASUREMENTS">lighted_photos</field>
                  </block>
                </next>
              </block>
            </statement>
            <next>
              <block type="summarize_function">
                <value name="DATA">
                  <block type="variables_get">
                    <field name="VAR">lighted_photos</field>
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
