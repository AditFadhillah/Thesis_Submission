// CircWood: Test Materials - Compare electrical resistance across wood types and coatings
// From: CircWood paper - electrical circuits on wood

export const circwoodMaterials = {
  name: 'CircWood: Test Materials',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">test_materials</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">results</field>
        <next>
          <block type="iteration_block">
            <statement name="FACTORS">
              <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">wood_species</field>
                    <value name="LEVELS">
                      <block type="lists_create_with">
                        <mutation items="10"></mutation>
                        <value name="ADD0">
                          <block type="text">
                            <field name="TEXT">lauan solid wood</field>
                          </block>
                        </value>
                        <value name="ADD1">
                          <block type="text">
                            <field name="TEXT">lauan plywood</field>
                          </block>
                        </value>
                        <value name="ADD2">
                          <block type="text">
                            <field name="TEXT">Japanese cypress</field>
                          </block>
                        </value>
                        <value name="ADD3">
                          <block type="text">
                            <field name="TEXT">paulownia</field>
                          </block>
                        </value>
                        <value name="ADD4">
                          <block type="text">
                            <field name="TEXT">Magnolia obovata</field>
                          </block>
                        </value>
                        <value name="ADD5">
                          <block type="text">
                            <field name="TEXT">Japanese cedar</field>
                          </block>
                        </value>
                        <value name="ADD6">
                          <block type="text">
                            <field name="TEXT">basswood</field>
                          </block>
                        </value>
                        <value name="ADD7">
                          <block type="text">
                            <field name="TEXT">beech</field>
                          </block>
                        </value>
                        <value name="ADD8">
                          <block type="text">
                            <field name="TEXT">oak</field>
                          </block>
                        </value>
                        <value name="ADD9">
                          <block type="text">
                            <field name="TEXT">walnut</field>
                          </block>
                        </value>
                      </block>
                    </value>
                <statement name="NESTED_FACTORS">
                  <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">coating</field>
                        <value name="LEVELS">
                          <block type="lists_create_with">
                            <mutation items="2"></mutation>
                            <value name="ADD0">
                              <block type="text">
                                <field name="TEXT">fire retardant</field>
                              </block>
                            </value>
                            <value name="ADD1">
                              <block type="text">
                                <field name="TEXT">no coating</field>
                              </block>
                            </value>
                          </block>
                        </value>
                      </block>
                </statement>
              </block>
                </statement>
            <statement name="FABRICATE">
              <block type="laser_fab">
                <field name="VAR">fabbed_object</field>
                <value name="GEOMETRY">
                  <block type="geometry_file">
                    <field name="FILENAME">circle.svg</field>
                  </block>
                </value>
                <value name="MATERIAL">
                  <block type="variables_get">
                        <field name="VAR">wood_species</field>
                      </block>
                </value>
                <value name="COATING">
                  <block type="variables_get">
                        <field name="VAR">coating</field>
                      </block>
                </value>
              </block>
            </statement>
            <statement name="MEASURE">
              <block type="measure_resistance">
                <field name="OBJECT">fabbed_object</field>
                <field name="LABEL">resistance</field>
                <field name="MEASUREMENTS">results</field>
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
