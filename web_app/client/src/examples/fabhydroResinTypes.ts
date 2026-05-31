// FabHydro: Resin Types - Compare flexibility of different resin materials
// From: FabHydro paper - inflatable structures

export const fabhydroResinTypes = {
  name: 'FabHydro: Resin Types',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">resin_types</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">compression_results</field>
        <next>
          <block type="batch_measurements">
            <field name="VAR">stretching_results</field>
            <next>
              <block type="iteration_block">
                <statement name="FACTORS">
                  <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">resin_type</field>
                        <value name="LEVELS">
                          <block type="lists_create_with">
                            <mutation items="4"></mutation>
                            <value name="ADD0">
                              <block type="text">
                                <field name="TEXT">standard</field>
                              </block>
                            </value>
                            <value name="ADD1">
                              <block type="text">
                                <field name="TEXT">tenacious</field>
                              </block>
                            </value>
                            <value name="ADD2">
                              <block type="text">
                                <field name="TEXT">F39</field>
                              </block>
                            </value>
                            <value name="ADD3">
                              <block type="text">
                                <field name="TEXT">F69</field>
                              </block>
                            </value>
                          </block>
                        </value>
                      </block>
                    </statement>
            <statement name="FABRICATE">
                  <block type="printer_fab">
                    <field name="VAR">resin_sample</field>
                    <value name="GEOMETRY">
                      <block type="geometry_file">
                        <field name="FILENAME">fabhydro_test_sample.stl</field>
                      </block>
                    </value>
                    <value name="MATERIAL">
                      <block type="variables_get">
                        <field name="VAR">resin_type</field>
                      </block>
                    </value>
                    <next>
                      <block type="instruction">
                        <value name="TEXT">
                          <block type="text"><field name="TEXT">Compress object as much as possible</field></block>
                        </value>
                        <next>
                          <block type="instruction">
                            <value name="TEXT">
                              <block type="text"><field name="TEXT">Extend object as much as possible</field></block>
                            </value>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </statement>
                <statement name="MEASURE">
                  <block type="measure_size">
                    <field name="DIMENSION">height_after_compression_mm</field>
                    <field name="MEASUREMENTS">compression_results</field>
                    <field name="OBJECT">resin_sample</field>
                    <next>
                      <block type="measure_time">
                        <field name="DURATION">compression_speed_seconds</field>
                        <field name="MEASUREMENTS">compression_results</field>
                        <field name="OBJECT">resin_sample</field>
                        <next>
                          <block type="measure_size">
                            <field name="DIMENSION">height_after_stretching_mm</field>
                            <field name="MEASUREMENTS">stretching_results</field>
                            <field name="OBJECT">resin_sample</field>
                            <next>
                              <block type="measure_time">
                                <field name="DURATION">stretching_speed_seconds</field>
                                <field name="MEASUREMENTS">stretching_results</field>
                                <field name="OBJECT">resin_sample</field>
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
                        <field name="VAR">compression_results</field>
                      </block>
                    </value>
                    <next>
                      <block type="summarize_function">
                        <value name="DATA">
                          <block type="variables_get">
                            <field name="VAR">stretching_results</field>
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
</xml>`
};
