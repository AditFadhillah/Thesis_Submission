// Paint Layers Test - Tests iterative paint layer application with human feedback

export const paintLayers = {
  name: 'Paint Layers (Simplified)',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">test_paint_layers</field>
    <statement name="BODY">
      <block type="immediate_measurements">
        <field name="VAR">photos</field>
        <next>
          <block type="laser_fab">
            <field name="VAR">flower</field>
            <value name="GEOMETRY">
              <block type="geometry_file">
                <field name="FILENAME">flower.svg</field>
              </block>
            </value>
            <value name="MATERIAL">
              <block type="text"><field name="TEXT">wood</field></block>
            </value>
            <value name="POWER">
              <block type="math_number"><field name="NUM">100</field></block>
            </value>
            <value name="SPEED">
              <block type="math_number"><field name="NUM">50</field></block>
            </value>
            <next>
              <block type="while_loop">
                <value name="CONDITION">
                  <block type="logic_boolean">
                    <field name="BOOL">TRUE</field>
                  </block>
                </value>
                <statement name="DO">
                  <block type="take_picture">
                    <field name="LABEL">photo</field>
                    <field name="MEASUREMENTS">photos</field>
                    <field name="OBJECT">flower</field>
                    <next>
                      <block type="instruction">
                        <value name="TEXT">
                          <block type="text"><field name="TEXT">add another coat of paint if not satisfied</field></block>
                        </value>
                      </block>
                    </next>
                  </block>
                </statement>
                <next>
                  <block type="summarize_function">
                    <value name="DATA">
                      <block type="variables_get">
                        <field name="VAR">photos</field>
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
