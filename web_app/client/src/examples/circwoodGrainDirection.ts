// CircWood Grain Direction - Tests electrical conductivity of laser-burned wood patterns
// From: CircWood paper - electrical circuits on wood

export const circwoodGrainDirection = {
  name: 'CircWood Grain Direction',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">test_grain_direction</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">results</field>
        <next>
          <block type="iteration_block">
            <statement name="FACTORS">
              <block type="define_factor">
                    <field name="ITERATION_TYPE">PARALLEL</field>
                    <field name="NAME">orientation</field>
                    <value name="LEVELS">
                      <block type="lists_create_with">
                        <mutation items="2"></mutation>
                        <value name="ADD0">
                          <block type="text">
                            <field name="TEXT">orthogonal</field>
                          </block>
                        </value>
                        <value name="ADD1">
                          <block type="text">
                            <field name="TEXT">along grain</field>
                          </block>
                        </value>
                      </block>
                    </value>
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
                  <block type="text">
                    <field name="TEXT">wood</field>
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
