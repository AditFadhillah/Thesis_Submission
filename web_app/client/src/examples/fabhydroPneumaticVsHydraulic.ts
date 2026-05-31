// FabHydro: Pneumatic vs Hydraulic - Compare air vs water actuation
// From: FabHydro paper - inflatable structures

export const fabhydroPneumaticVsHydraulic = {
  name: 'FabHydro: Pneumatic vs Hydraulic',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">pneumatic_vs_hydraulic</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">expansion_results</field>
        <next>
          <block type="iteration_block">
            <statement name="FACTORS">
              <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">fill_medium</field>
                    <value name="LEVELS">
                      <block type="lists_create_with">
                        <mutation items="2"></mutation>
                        <value name="ADD0">
                          <block type="text">
                            <field name="TEXT">water</field>
                          </block>
                        </value>
                        <value name="ADD1">
                          <block type="text">
                            <field name="TEXT">air</field>
                          </block>
                        </value>
                      </block>
                    </value>
                  </block>
                </statement>
            <statement name="FABRICATE">
              <block type="printer_fab">
                <field name="VAR">fabbed_object</field>
                <value name="GEOMETRY">
                  <block type="geometry_file">
                    <field name="FILENAME">single_actuator_single_generator.stl</field>
                  </block>
                </value>
                <next>
                  <block type="instruction">
                    <value name="TEXT">
                      <block type="text_join">
                        <mutation items="2"></mutation>
                        <value name="ADD0">
                          <block type="text">
                            <field name="TEXT">fill object with </field>
                          </block>
                        </value>
                        <value name="ADD1">
                          <block type="variables_get">
                        <field name="VAR">fill_medium</field>
                      </block>
                        </value>
                      </block>
                    </value>
                  </block>
                </next>
              </block>
            </statement>
            <statement name="MEASURE">
              <block type="measure_size">
                <field name="OBJECT">fabbed_object</field>
                <field name="DIMENSION">displacement of tip</field>
                <field name="MEASUREMENTS">expansion_results</field>
              </block>
            </statement>
            <next>
              <block type="summarize_function">
                <value name="DATA">
                  <block type="variables_get">
                    <field name="VAR">expansion_results</field>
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

