// User Assembly Time (DOE) - Tests assembly complexity × user skill effects on completion time

export const userAssemblyTimeDOE = {
  name: 'User Assembly Time (DOE)',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">test_user_assembly_time</field>
    <statement name="BODY">
      <block type="immediate_measurements">
        <field name="VAR">timings</field>
        <next>
          <block type="assign_variable">
            <field name="VAR">treatments</field>
            <value name="VALUE">
              <block type="shuffle_block">
                <value name="LIST">
                  <block type="list_concatenate">
                    <value name="LIST1">
                      <block type="list_multiply">
                        <value name="LIST">
                          <block type="lists_create_with">
                            <mutation items="1"></mutation>
                            <value name="ADD0">
                              <block type="text"><field name="TEXT">simple_first</field></block>
                            </value>
                          </block>
                        </value>
                        <value name="COUNT">
                          <block type="math_number"><field name="NUM">2</field></block>
                        </value>
                      </block>
                    </value>
                    <value name="LIST2">
                      <block type="list_multiply">
                        <value name="LIST">
                          <block type="lists_create_with">
                            <mutation items="1"></mutation>
                            <value name="ADD0">
                              <block type="text"><field name="TEXT">complex_first</field></block>
                            </value>
                          </block>
                        </value>
                        <value name="COUNT">
                          <block type="math_number"><field name="NUM">2</field></block>
                        </value>
                      </block>
                    </value>
                  </block>
                </value>
              </block>
            </value>
            <next>
              <block type="parallel_loop">
                <field name="VAR">user_treatment</field>
                <value name="LIST">
                  <block type="enumerate_block">
                    <value name="LIST">
                      <block type="variables_get">
                        <field name="VAR">treatments</field>
                      </block>
                    </value>
                  </block>
                </value>
                <statement name="DO">
                  <block type="assign_variable">
                    <field name="VAR">user</field>
                    <value name="VALUE">
                      <block type="list_get_index">
                        <value name="LIST">
                          <block type="variables_get">
                            <field name="VAR">user_treatment</field>
                          </block>
                        </value>
                        <value name="INDEX">
                          <block type="math_number"><field name="NUM">0</field></block>
                        </value>
                      </block>
                    </value>
                    <next>
                      <block type="assign_variable">
                        <field name="VAR">treatment</field>
                        <value name="VALUE">
                          <block type="list_get_index">
                            <value name="LIST">
                              <block type="variables_get">
                                <field name="VAR">user_treatment</field>
                              </block>
                            </value>
                            <value name="INDEX">
                              <block type="math_number"><field name="NUM">1</field></block>
                            </value>
                          </block>
                        </value>
                        <next>
                          <block type="printer_fab">
                            <field name="VAR">simple_assembly</field>
                            <value name="GEOMETRY">
                              <block type="geometry_file">
                                <field name="FILENAME">simple_assembly.stl</field>
                              </block>
                            </value>
                            <value name="MATERIAL">
                              <block type="text"><field name="TEXT">PLA</field></block>
                            </value>
                            <next>
                              <block type="printer_fab">
                                <field name="VAR">complex_assembly</field>
                                <value name="GEOMETRY">
                                  <block type="geometry_file">
                                    <field name="FILENAME">complex_assembly.stl</field>
                                  </block>
                                </value>
                                <value name="MATERIAL">
                                  <block type="text"><field name="TEXT">PLA</field></block>
                                </value>
                                <next>
                                  <block type="assign_variable">
                                    <field name="VAR">order</field>
                                    <value name="VALUE">
                                      <block type="lists_create_empty"></block>
                                    </value>
                                            <next>
                                      <block type="if_else">
                                        <value name="CONDITION">
                                          <block type="comparison">
                                            <field name="OP">==</field>
                                            <value name="A">
                                              <block type="variables_get">
                                                <field name="VAR">treatment</field>
                                              </block>
                                            </value>
                                            <value name="B">
                                              <block type="text"><field name="TEXT">simple_first</field></block>
                                            </value>
                                          </block>
                                        </value>
                                        <statement name="IF_DO">
                                          <block type="assign_variable">
                                            <field name="VAR">order</field>
                                            <value name="VALUE">
                                              <block type="lists_create_with">
                                                <mutation items="2"></mutation>
                                                <value name="ADD0">
                                                  <block type="variables_get">
                                                    <field name="VAR">simple_assembly</field>
                                                  </block>
                                                </value>
                                                <value name="ADD1">
                                                  <block type="variables_get">
                                                    <field name="VAR">complex_assembly</field>
                                                  </block>
                                                </value>
                                              </block>
                                            </value>
                                          </block>
                                        </statement>
                                        <statement name="ELSE_DO">
                                          <block type="assign_variable">
                                            <field name="VAR">order</field>
                                            <value name="VALUE">
                                              <block type="lists_create_with">
                                                <mutation items="2"></mutation>
                                                <value name="ADD0">
                                                  <block type="variables_get">
                                                    <field name="VAR">complex_assembly</field>
                                                  </block>
                                                </value>
                                                <value name="ADD1">
                                                  <block type="variables_get">
                                                    <field name="VAR">simple_assembly</field>
                                                  </block>
                                                </value>
                                              </block>
                                            </value>
                                          </block>
                                        </statement>
                                        <next>
                                          <block type="series_loop">
                                            <field name="VAR">assembly</field>
                                            <value name="LIST">
                                              <block type="variables_get">
                                                <field name="VAR">order</field>
                                              </block>
                                            </value>
                                            <statement name="DO">
                                              <block type="instruction">
                                                <value name="TEXT">
                                                  <block type="text"><field name="TEXT">solve the assembly</field></block>
                                                </value>
                                                <next>
                                                  <block type="measure_time">
                                                    <field name="LABEL">time_to_solve_assembly</field>
                                                    <field name="MEASUREMENTS">timings</field>
                                                    <field name="OBJECT">assembly</field>
                                                  </block>
                                                </next>
                                              </block>
                                            </statement>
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
                        <field name="VAR">timings</field>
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
