// Aline: Cross Section Ratios
// 4D printing with shape memory materials - tests bending behavior with different cross sections

export const alineCrossSectionRatios = {
  name: 'Aline: Cross Section Ratios',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">test_cross_section_ratios</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">bending_results</field>
        <next>
          <block type="iteration_block">
            <statement name="FACTORS">
              <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">bending_direction</field>
                    <value name="LEVELS">
                      <block type="lists_create_with">
                        <mutation items="5"></mutation>
                        <value name="ADD0">
                          <block type="text"><field name="TEXT">0</field></block>
                        </value>
                        <value name="ADD1">
                          <block type="text"><field name="TEXT">45</field></block>
                        </value>
                        <value name="ADD2">
                          <block type="text"><field name="TEXT">90</field></block>
                        </value>
                        <value name="ADD3">
                          <block type="text"><field name="TEXT">135</field></block>
                        </value>
                        <value name="ADD4">
                          <block type="text"><field name="TEXT">180</field></block>
                        </value>
                      </block>
                    </value>
                <statement name="NESTED_FACTORS">
                  <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">cross_section_ratio</field>
                        <value name="LEVELS">
                          <block type="range_block">
                            <value name="START">
                              <block type="math_number"><field name="NUM">1</field></block>
                            </value>
                            <value name="END">
                              <block type="math_number"><field name="NUM">8</field></block>
                            </value>
                          </block>
                        </value>
                        <statement name="NESTED_FACTORS">
                          <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">repetition</field>
                            <value name="LEVELS">
                              <block type="range_block">
                                <value name="START">
                                  <block type="math_number"><field name="NUM">0</field></block>
                                </value>
                                <value name="END">
                                  <block type="math_number"><field name="NUM">2</field></block>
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
                <field name="VAR">printed_sample</field>
                <value name="GEOMETRY">
                  <block type="geometry_file">
                    <field name="FILENAME">cube_4x4x60.stl</field>
                  </block>
                </value>
                <value name="MATERIAL">
                  <block type="text"><field name="TEXT">shape memory polymer</field></block>
                </value>
                <value name="INFILL_PATTERN">
                  <block type="text"><field name="TEXT">rectilinear</field></block>
                </value>
                <value name="INFILL_DENSITY">
                  <block type="math_number"><field name="NUM">100</field></block>
                </value>
              </block>
            </statement>
            <statement name="MEASURE">
              <block type="human_post_process">
                <field name="VAR">activated_sample</field>
                <value name="OBJECT">
                  <block type="variables_get">
                    <field name="VAR">printed_sample</field>
                  </block>
                </value>
                <value name="INSTRUCTION">
                  <block type="text"><field name="TEXT">Submerge in hot water to activate shape memory</field></block>
                </value>
                <next>
                  <block type="observe_outcome">
                    <field name="TYPE">SIZE</field>
                    <field name="LABEL">bend_angle_after_activation</field>
                    <field name="MEASUREMENTS">bending_results</field>
                    <field name="OBJECT">activated_sample</field>
                  </block>
                </next>
              </block>
            </statement>
            <next>
              <block type="summarize_function">
                <value name="DATA">
                  <block type="variables_get">
                    <field name="VAR">bending_results</field>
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
