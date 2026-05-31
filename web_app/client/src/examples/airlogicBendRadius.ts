// AirLogic OR Bend Radius - Tests how bend radius affects pneumatic OR gate airflow
// From: AirLogic paper - pneumatic logic gates

export const airlogicBendRadius = {
  name: 'AirLogic OR Bend Radius',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">or_bendradius</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">results</field>
        <next>
          <block type="iteration_block">
            <statement name="FACTORS">
              <block type="define_factor">
                <field name="NAME">bend_radius</field>
                <field name="ITERATION_TYPE">PARALLEL</field>
                <value name="LEVELS">
                  <block type="arange_block">
                    <value name="START">
                      <block type="math_number"><field name="NUM">0</field></block>
                    </value>
                    <value name="END">
                      <block type="math_number"><field name="NUM">20</field></block>
                    </value>
                    <value name="STEP">
                      <block type="math_number"><field name="NUM">5</field></block>
                    </value>
                  </block>
                </value>
                <statement name="NESTED_FACTORS">
                  <block type="define_factor">
                    <field name="NAME">input_massflow</field>
                    <field name="ITERATION_TYPE">SERIES</field>
                    <value name="LEVELS">
                      <block type="lists_create_with">
                        <mutation items="4"></mutation>
                        <value name="ADD0">
                          <block type="text">
                            <field name="TEXT">5e-5</field>
                          </block>
                        </value>
                        <value name="ADD1">
                          <block type="text">
                            <field name="TEXT">9.5e-5</field>
                          </block>
                        </value>
                        <value name="ADD2">
                          <block type="text">
                            <field name="TEXT">14e-5</field>
                          </block>
                        </value>
                        <value name="ADD3">
                          <block type="text">
                            <field name="TEXT">18.5e-5</field>
                          </block>
                        </value>
                      </block>
                    </value>
                  </block>
                </statement>
              </block>
            </statement>
            <statement name="FABRICATE">
              <block type="printer_fab">
                <field name="VAR">fabbed_object</field>
                <value name="GEOMETRY">
                  <block type="stl_modify">
                    <field name="MODIFICATION_TYPE">bent inlet</field>
                    <value name="GEOMETRY">
                      <block type="geometry_file">
                        <field name="FILENAME">or.stl</field>
                      </block>
                    </value>
                    <value name="PARAM">
                      <block type="variables_get">
                        <field name="VAR">bend_radius</field>
                      </block>
                    </value>
                  </block>
                </value>
                <value name="MATERIAL">
                  <block type="text"><field name="TEXT">PLA</field></block>
                </value>
              </block>
            </statement>
            <statement name="MEASURE">
              <block type="instruction">
                <value name="TEXT">
                  <block type="text"><field name="TEXT">set the air compressor to the specified input massflow and connect the object</field></block>
                </value>
                <next>
                  <block type="measure_airflow">
                    <field name="MEASUREMENTS">results</field>
                    <field name="OBJECT">fabbed_object</field>
                    <value name="LABEL">
                      <block type="text_join">
                        <mutation items="2"></mutation>
                        <value name="ADD0">
                          <block type="text">
                            <field name="TEXT">airflow at </field>
                          </block>
                        </value>
                        <value name="ADD1">
                          <block type="variables_get">
                            <field name="VAR">input_massflow</field>
                          </block>
                        </value>
                      </block>
                    </value>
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
