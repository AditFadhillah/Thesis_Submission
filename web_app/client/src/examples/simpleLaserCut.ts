// Simple Laser Cut - DOE experiment testing material × power on laser cutting

export const simpleLaserCut = {
  name: 'Simple Laser Cut (DOE)',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">test_simple_laser_cut</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">results</field>
        <next>
          <block type="iteration_block">
            <statement name="FACTORS">
              <block type="define_factor">
                <field name="NAME">material</field>
                <field name="ITERATION_TYPE">PARALLEL</field>
                <value name="LEVELS">
                  <block type="lists_create_with">
                    <mutation items="2"></mutation>
                    <value name="ADD0">
                      <block type="text"><field name="TEXT">wood</field></block>
                    </value>
                    <value name="ADD1">
                      <block type="text"><field name="TEXT">acrylic</field></block>
                    </value>
                  </block>
                </value>
              </block>
            </statement>
            <statement name="FABRICATE">
              <block type="laser_fab">
                <field name="VAR">cut_piece</field>
                <value name="GEOMETRY">
                  <block type="geometry_file">
                    <field name="FILENAME">flower.svg</field>
                  </block>
                </value>
                <value name="MATERIAL">
                  <block type="variables_get">
                    <field name="VAR">material</field>
                  </block>
                </value>
                <value name="POWER">
                  <block type="math_number"><field name="NUM">100</field></block>
                </value>
                <value name="SPEED">
                  <block type="math_number"><field name="NUM">50</field></block>
                </value>
              </block>
            </statement>
            <statement name="MEASURE">
              <block type="measure_size">
                <field name="DIMENSION">width_mm</field>
                <field name="MEASUREMENTS">results</field>
                <field name="OBJECT">cut_piece</field>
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
