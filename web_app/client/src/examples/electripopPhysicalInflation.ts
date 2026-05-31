// ElectriPop: Physical Inflation - Measure inflation timing for different designs
// From: ElectriPop paper - inflatable electrostatic structures

export const electripopPhysicalInflation = {
  name: 'ElectriPop: Physical Inflation',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">physical_inflation</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">inflation_times</field>
        <next>
          <block type="iteration_block">
            <statement name="FACTORS">
              <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">design_type</field>
                    <value name="LEVELS">
                      <block type="lists_create_with">
                        <mutation items="2"></mutation>
                        <value name="ADD0">
                          <block type="text">
                            <field name="TEXT">snowman</field>
                          </block>
                        </value>
                        <value name="ADD1">
                          <block type="text">
                            <field name="TEXT">Christmas_tree</field>
                          </block>
                        </value>
                      </block>
                    </value>
                  </block>
                </statement>
            <statement name="FABRICATE">
              <block type="printer_fab">
                <field name="VAR">inflatable_structure</field>
                <value name="GEOMETRY">
                  <block type="text_join">
                    <mutation items="2"></mutation>
                    <value name="ADD0">
                      <block type="variables_get">
                        <field name="VAR">design_type</field>
                      </block>
                    </value>
                    <value name="ADD1">
                      <block type="text">
                        <field name="TEXT">.stl</field>
                      </block>
                    </value>
                  </block>
                </value>
                <next>
                  <block type="instruction">
                    <value name="TEXT">
                      <block type="text"><field name="TEXT">Prepare the inflatable structure and connect to inflation source</field></block>
                    </value>
                  </block>
                </next>
              </block>
            </statement>
            <statement name="MEASURE">
              <block type="measure_time">
                <field name="LABEL">time to full inflation</field>
                <field name="MEASUREMENTS">inflation_times</field>
                <field name="OBJECT">inflatable_structure</field>
              </block>
            </statement>
            <next>
              <block type="summarize_function">
                <value name="DATA">
                  <block type="variables_get">
                    <field name="VAR">inflation_times</field>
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
