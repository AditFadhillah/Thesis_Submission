// Force at Break Test - Tests structural strength of different materials
// Uses parametric rectangle geometry with varying widths

export const forceAtBreak = {
  name: 'Force at Break Test',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">test_force_at_break</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">breakage_points</field>
        <next>
          <block type="parallel_loop">
            <field name="VAR">rect_length</field>
            <value name="LIST">
              <block type="arange_block">
                <value name="START">
                  <block type="math_number">
                    <field name="NUM">50</field>
                  </block>
                </value>
                <value name="END">
                  <block type="math_number">
                    <field name="NUM">100</field>
                  </block>
                </value>
                <value name="STEP">
                  <block type="math_number">
                    <field name="NUM">25</field>
                  </block>
                </value>
              </block>
            </value>
            <statement name="DO">
              <block type="parallel_loop">
                <field name="VAR">material</field>
                <value name="LIST">
                  <block type="lists_create_with">
                    <mutation items="2"></mutation>
                    <value name="ADD0">
                      <block type="text">
                        <field name="TEXT">wood</field>
                      </block>
                    </value>
                    <value name="ADD1">
                      <block type="text">
                        <field name="TEXT">acrylic</field>
                      </block>
                    </value>
                  </block>
                </value>
                <statement name="DO">
                  <block type="laser_fab">
                    <field name="VAR">fabbed_object</field>
                    <value name="GEOMETRY">
                      <block type="create_rectangle">
                        <value name="WIDTH">
                          <block type="variables_get">
                            <field name="VAR">rect_length</field>
                          </block>
                        </value>
                        <value name="HEIGHT">
                          <block type="math_number">
                            <field name="NUM">20</field>
                          </block>
                        </value>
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
                      <block type="instruction">
                        <value name="TEXT">
                          <block type="text"><field name="TEXT">place the object with 1cm overlapping a shelf at each end and the remainder suspended</field></block>
                        </value>
                        <next>
                          <block type="instruction">
                            <value name="TEXT">
                              <block type="text"><field name="TEXT">place weights on the object until it breaks</field></block>
                            </value>
                            <next>
                              <block type="measure_weight">
                                <field name="LABEL">total weight placed at break</field>
                                <field name="MEASUREMENTS">breakage_points</field>
                                <field name="OBJECT">fabbed_object</field>
                              </block>
                            </next>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </statement>
              </block>
            </statement>
            <next>
              <block type="summarize_function">
                <value name="DATA">
                  <block type="variables_get">
                    <field name="VAR">breakage_points</field>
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
