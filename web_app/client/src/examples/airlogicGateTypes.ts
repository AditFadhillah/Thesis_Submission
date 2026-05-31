// AirLogic Airflow Gate Types - Characterize airflow behavior of different logic gates and input widgets
// From: AirLogic paper - pneumatic logic gates and input devices

export const airlogicGateTypes = {
  name: 'AirLogic Airflow Gate Types',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">airflow_gatetypes</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">results</field>
        <next>
          <block type="iteration_block">
            <statement name="FACTORS">
              <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">widget_type</field>
                    <value name="LEVELS">
                      <block type="lists_create_with">
                        <mutation items="9"></mutation>
                        <value name="ADD0">
                          <block type="text">
                            <field name="TEXT">and.stl</field>
                          </block>
                        </value>
                        <value name="ADD1">
                          <block type="text">
                            <field name="TEXT">or.stl</field>
                          </block>
                        </value>
                        <value name="ADD2">
                          <block type="text">
                            <field name="TEXT">not.stl</field>
                          </block>
                        </value>
                        <value name="ADD3">
                          <block type="text">
                            <field name="TEXT">xor.stl</field>
                          </block>
                        </value>
                        <value name="ADD4">
                          <block type="text">
                            <field name="TEXT">touch.stl</field>
                          </block>
                        </value>
                        <value name="ADD5">
                          <block type="text">
                            <field name="TEXT">button.stl</field>
                          </block>
                        </value>
                        <value name="ADD6">
                          <block type="text">
                            <field name="TEXT">rocker.stl</field>
                          </block>
                        </value>
                        <value name="ADD7">
                          <block type="text">
                            <field name="TEXT">dial.stl</field>
                          </block>
                        </value>
                        <value name="ADD8">
                          <block type="text">
                            <field name="TEXT">slider.stl</field>
                          </block>
                        </value>
                      </block>
                    </value>
                <statement name="NESTED_FACTORS">
                  <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">input_massflow</field>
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
                  <block type="geometry_file">
                    <field name="FILENAME"></field>
                    <value name="FILENAME">
                      <block type="variables_get">
                        <field name="VAR">widget_type</field>
                      </block>
                    </value>
                  </block>
                </value>
                <value name="MATERIAL">
                  <block type="text">
                    <field name="TEXT">PLA</field>
                  </block>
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
                    <field name="OBJECT">fabbed_object</field>
                    <field name="MEASUREMENTS">results</field>
                    <value name="LABEL">
                      <block type="text_join">
                        <mutation items="2"></mutation>
                        <value name="ADD0">
                          <block type="text">
                            <field name="TEXT">output at massflow </field>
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
