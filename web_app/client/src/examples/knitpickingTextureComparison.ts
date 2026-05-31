// KnitPicking: Texture Comparison
// Knits multiple textures from database and measures weight and dimensional properties

export const knitpickingTextureComparison = {
  name: 'KnitPicking: Texture Comparison',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">compare_knit_textures</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">weights</field>
        <next>
          <block type="batch_measurements">
            <field name="VAR">dims</field>
            <next>
              <block type="iteration_block">
                <statement name="FACTORS">
                  <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">texture_id</field>
                        <value name="LEVELS">
                          <block type="range_block">
                            <value name="START">
                              <block type="math_number"><field name="NUM">0</field></block>
                            </value>
                            <value name="END">
                              <block type="math_number"><field name="NUM">9</field></block>
                            </value>
                          </block>
                        </value>
                      </block>
                    </statement>
            <statement name="FABRICATE">
                  <block type="knitting_machine_knit">
                    <field name="VAR">single_knitted</field>
                    <value name="GEOMETRY">
                      <block type="geometry_file">
                        <field name="FILENAME">texture.knit</field>
                      </block>
                    </value>
                    <next>
                      <block type="human_post_process">
                        <field name="VAR">processed_knit</field>
                        <value name="OBJECT">
                          <block type="variables_get">
                            <field name="VAR">single_knitted</field>
                          </block>
                        </value>
                        <value name="INSTRUCTION">
                          <block type="text"><field name="TEXT">Add eyelets to centre and end of each edge (8 eyelets)</field></block>
                        </value>
                      </block>
                    </next>
                  </block>
                </statement>
                <statement name="MEASURE">
                  <block type="observe_outcome">
                    <field name="TYPE">WEIGHT</field>
                    <field name="LABEL">fabric_weight</field>
                    <field name="MEASUREMENTS">weights</field>
                    <field name="OBJECT">processed_knit</field>
                    <next>
                      <block type="human_post_process">
                        <field name="VAR">laid_knit</field>
                        <value name="OBJECT">
                          <block type="variables_get">
                            <field name="VAR">processed_knit</field>
                          </block>
                        </value>
                        <value name="INSTRUCTION">
                          <block type="text"><field name="TEXT">Lay on sandpaper</field></block>
                        </value>
                        <next>
                          <block type="observe_outcome">
                            <field name="TYPE">SIZE</field>
                            <field name="LABEL">unstretched_length</field>
                            <field name="MEASUREMENTS">dims</field>
                            <field name="OBJECT">laid_knit</field>
                            <next>
                              <block type="observe_outcome">
                                <field name="TYPE">SIZE</field>
                                <field name="LABEL">unstretched_width</field>
                                <field name="MEASUREMENTS">dims</field>
                                <field name="OBJECT">laid_knit</field>
                                <next>
                                  <block type="human_post_process">
                                    <field name="VAR">stretched_knit</field>
                                    <value name="OBJECT">
                                      <block type="variables_get">
                                        <field name="VAR">laid_knit</field>
                                      </block>
                                    </value>
                                    <value name="INSTRUCTION">
                                      <block type="text"><field name="TEXT">Attach 100g weights to all edges</field></block>
                                    </value>
                                    <next>
                                      <block type="observe_outcome">
                                        <field name="TYPE">SIZE</field>
                                        <field name="LABEL">stretched_length</field>
                                        <field name="MEASUREMENTS">dims</field>
                                        <field name="OBJECT">stretched_knit</field>
                                        <next>
                                          <block type="observe_outcome">
                                            <field name="TYPE">SIZE</field>
                                            <field name="LABEL">stretched_width</field>
                                            <field name="MEASUREMENTS">dims</field>
                                            <field name="OBJECT">stretched_knit</field>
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
                    </next>
                  </block>
                </statement>
                <next>
                  <block type="summarize_function">
                    <value name="DATA">
                      <block type="variables_get">
                        <field name="VAR">weights</field>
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
