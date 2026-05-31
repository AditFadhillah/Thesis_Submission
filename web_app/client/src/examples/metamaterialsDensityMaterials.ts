// Developable Metamaterials: Density and Materials
// Tests laser-cut ruffle designs under compression loads in different materials

export const metamaterialsDensityMaterials = {
  name: 'Metamaterials: Density and Materials',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">test_density_and_materials</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">results</field>
        <next>
          <block type="iteration_block">
            <statement name="FACTORS">
              <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">ruffle_design</field>
                    <value name="LEVELS">
                      <block type="lists_create_with">
                        <mutation items="3"></mutation>
                        <value name="ADD0">
                          <block type="text"><field name="TEXT">default</field></block>
                        </value>
                        <value name="ADD1">
                          <block type="text"><field name="TEXT">wide</field></block>
                        </value>
                        <value name="ADD2">
                          <block type="text"><field name="TEXT">dense</field></block>
                        </value>
                      </block>
                    </value>
                    <statement name="NESTED_FACTORS">
                      <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">material</field>
                        <value name="LEVELS">
                          <block type="lists_create_with">
                            <mutation items="3"></mutation>
                            <value name="ADD0">
                              <block type="text"><field name="TEXT">flipchart</field></block>
                            </value>
                            <value name="ADD1">
                              <block type="text"><field name="TEXT">office paper</field></block>
                            </value>
                            <value name="ADD2">
                              <block type="text"><field name="TEXT">plastic</field></block>
                            </value>
                          </block>
                        </value>
                        <statement name="NESTED_FACTORS">
                          <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">load_direction</field>
                            <value name="LEVELS">
                              <block type="lists_create_with">
                                <mutation items="2"></mutation>
                                <value name="ADD0">
                                  <block type="text"><field name="TEXT">X</field></block>
                                </value>
                                <value name="ADD1">
                                  <block type="text"><field name="TEXT">Y</field></block>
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
              <block type="laser_fab">
                <field name="VAR">fabbed_object</field>
                <value name="GEOMETRY">
                  <block type="geometry_file">
                    <field name="FILENAME">ruffle_default.svg</field>
                  </block>
                </value>
                <value name="MATERIAL">
                  <block type="variables_get">
                        <field name="VAR">material</field>
                      </block>
                </value>
                <value name="POWER">
                  <block type="math_number"><field name="NUM">100</field></block>
                </value>
                <value name="SPEED">
                  <block type="math_number"><field name="NUM">50</field></block>
                </value>
                <next>
                  <block type="human_post_process">
                    <field name="VAR">assembled_object</field>
                    <value name="OBJECT">
                      <block type="variables_get">
                        <field name="VAR">fabbed_object</field>
                      </block>
                    </value>
                    <value name="INSTRUCTION">
                      <block type="text"><field name="TEXT">Assemble matched ruffles</field></block>
                    </value>
                  </block>
                </next>
              </block>
            </statement>
            <statement name="MEASURE">
              <block type="observe_outcome">
                <field name="TYPE">SIZE</field>
                <field name="LABEL">height_at_rest</field>
                <field name="MEASUREMENTS">results</field>
                <field name="OBJECT">assembled_object</field>
                <next>
                  <block type="human_post_process">
                    <field name="VAR">plated_object</field>
                    <value name="OBJECT">
                      <block type="variables_get">
                        <field name="VAR">assembled_object</field>
                      </block>
                    </value>
                    <value name="INSTRUCTION">
                      <block type="text"><field name="TEXT">Apply acrylic plate</field></block>
                    </value>
                    <next>
                      <block type="series_loop">
                        <field name="VAR">current_load</field>
                        <value name="LIST">
                          <block type="lists_create_with">
                            <mutation items="6"></mutation>
                            <value name="ADD0">
                              <block type="math_number"><field name="NUM">0</field></block>
                            </value>
                            <value name="ADD1">
                              <block type="math_number"><field name="NUM">10</field></block>
                            </value>
                            <value name="ADD2">
                              <block type="math_number"><field name="NUM">20</field></block>
                            </value>
                            <value name="ADD3">
                              <block type="math_number"><field name="NUM">50</field></block>
                            </value>
                            <value name="ADD4">
                              <block type="math_number"><field name="NUM">100</field></block>
                            </value>
                            <value name="ADD5">
                              <block type="math_number"><field name="NUM">200</field></block>
                            </value>
                          </block>
                        </value>
                        <statement name="DO">
                          <block type="human_post_process">
                            <field name="VAR">loaded_object</field>
                            <value name="OBJECT">
                              <block type="variables_get">
                                <field name="VAR">plated_object</field>
                              </block>
                            </value>
                            <value name="INSTRUCTION">
                              <block type="text"><field name="TEXT">Apply load</field></block>
                            </value>
                            <next>
                              <block type="observe_outcome">
                                <field name="TYPE">SIZE</field>
                                <field name="LABEL">height_under_load</field>
                                <field name="MEASUREMENTS">results</field>
                                <field name="OBJECT">loaded_object</field>
                              </block>
                            </next>
                          </block>
                        </statement>
                        <next>
                          <block type="human_post_process">
                            <field name="VAR">unloaded_object</field>
                            <value name="OBJECT">
                              <block type="variables_get">
                                <field name="VAR">plated_object</field>
                              </block>
                            </value>
                            <value name="INSTRUCTION">
                              <block type="text"><field name="TEXT">Remove all loads</field></block>
                            </value>
                            <next>
                              <block type="observe_outcome">
                                <field name="TYPE">SIZE</field>
                                <field name="LABEL">height_after_unload</field>
                                <field name="MEASUREMENTS">results</field>
                                <field name="OBJECT">unloaded_object</field>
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
