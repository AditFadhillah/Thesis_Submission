// DesignMouldGrow: Geometric Features - Testing mycelium shrinkage across geometries
// From: DesignMouldGrow paper - biological materials research

export const designmouldgrowGeometricFeatures = {
  name: 'DesignMouldGrow: Geometric Features',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">geometric_features</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">shrinkage_results</field>
        <next>
          <block type="iteration_block">
            <statement name="FACTORS">
              <block type="define_factor">
                <field name="ITERATION_TYPE">PARALLEL</field>
                <field name="NAME">geometry_type</field>
                <value name="LEVELS">
                  <block type="lists_create_with">
                    <mutation items="3"></mutation>
                    <value name="ADD0">
                      <block type="text"><field name="TEXT">ramps.stl</field></block>
                    </value>
                    <value name="ADD1">
                      <block type="text"><field name="TEXT">circular.stl</field></block>
                    </value>
                    <value name="ADD2">
                      <block type="text"><field name="TEXT">patterns.stl</field></block>
                    </value>
                  </block>
                </value>
                <next>
                  <block type="define_factor">
                    <field name="ITERATION_TYPE">SERIES</field>
                    <field name="NAME">myco_material</field>
                    <value name="LEVELS">
                      <block type="lists_create_with">
                        <mutation items="2"></mutation>
                        <value name="ADD0">
                          <block type="text"><field name="TEXT">30% coffee inclusions</field></block>
                        </value>
                        <value name="ADD1">
                          <block type="text"><field name="TEXT">no inclusions</field></block>
                        </value>
                      </block>
                    </value>
                  </block>
                </next>
              </block>
            </statement>
            <statement name="FABRICATE">
              <block type="printer_fab">
                <field name="VAR">mould</field>
                <value name="GEOMETRY">
                  <block type="geometry_file_dynamic">
                    <value name="FILENAME">
                      <block type="variables_get">
                        <field name="VAR">geometry_type</field>
                      </block>
                    </value>
                  </block>
                </value>
                <value name="MATERIAL">
                  <block type="text">
                    <field name="TEXT">PLA</field>
                  </block>
                </value>
                <value name="INFILL_PATTERN">
                  <block type="text">
                    <field name="TEXT">grid</field>
                  </block>
                </value>
                <value name="INFILL_DENSITY">
                  <block type="math_number">
                    <field name="NUM">100</field>
                  </block>
                </value>
                <next>
                  <block type="human_post_process">
                    <field name="VAR">mycelium_object</field>
                    <value name="OBJECT">
                      <block type="variables_get">
                        <field name="VAR">mould</field>
                      </block>
                    </value>
                    <value name="INSTRUCTION">
                      <block type="text">
                        <field name="TEXT">mould the mycomaterial in the printed mould</field>
                      </block>
                    </value>
                    <next>
                      <block type="instruction">
                        <value name="TEXT">
                          <block type="text">
                            <field name="TEXT">Wait 1 week for growth</field>
                          </block>
                        </value>
                        <next>
                          <block type="instruction">
                            <value name="TEXT">
                              <block type="text">
                                <field name="TEXT">Remove material from mould</field>
                              </block>
                            </value>
                            <next>
                              <block type="instruction">
                                <value name="TEXT">
                                  <block type="text">
                                    <field name="TEXT">Wait 3 days</field>
                                  </block>
                                </value>
                                <next>
                                  <block type="instruction">
                                    <value name="TEXT">
                                      <block type="text">
                                        <field name="TEXT">Dry in 50-80C oven for 7 weeks</field>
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
                </next>
              </block>
            </statement>
            <statement name="MEASURE">
              <block type="human_judge">
                <field name="MEASUREMENTS">shrinkage_results</field>
                <value name="OBJECT">
                  <block type="variables_get">
                    <field name="VAR">mycelium_object</field>
                  </block>
                </value>
                <value name="ASPECT">
                  <block type="text">
                    <field name="TEXT">dimension (mm)</field>
                  </block>
                </value>
              </block>
            </statement>
          </block>
        </next>
      </block>
    </statement>
  </block>
</xml>`
};
