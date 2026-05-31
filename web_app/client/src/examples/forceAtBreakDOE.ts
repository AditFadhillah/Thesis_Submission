// Force at Break Test (DOE) - Tests structural strength across length × material combinations

export const forceAtBreakDOE = {
  name: 'Force at Break (DOE)',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">test_force_at_break_doe</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">breakage_points</field>
        <next>
          <block type="iteration_block">
            <statement name="FACTORS">
              <block type="define_factor">
                <field name="NAME">rect_length</field>
                <field name="ITERATION_TYPE">PARALLEL</field>
                <value name="LEVELS">
                  <block type="arange_block">
                    <value name="START">
                      <block type="math_number"><field name="NUM">50</field></block>
                    </value>
                    <value name="END">
                      <block type="math_number"><field name="NUM">100</field></block>
                    </value>
                    <value name="STEP">
                      <block type="math_number"><field name="NUM">25</field></block>
                    </value>
                  </block>
                </value>
                <statement name="NESTED_FACTORS">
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
              </block>
            </statement>
            <statement name="FABRICATE">
              <block type="laser_fab">
                <field name="VAR">test_piece</field>
                <value name="GEOMETRY">
                  <block type="create_rectangle">
                    <value name="WIDTH">
                      <block type="variables_get">
                        <field name="VAR">rect_length</field>
                      </block>
                    </value>
                    <value name="HEIGHT">
                      <block type="math_number"><field name="NUM">20</field></block>
                    </value>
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
              <block type="instruction">
                <value name="TEXT">
                  <block type="text"><field name="TEXT">Place object with 1cm overlapping shelf at each end, remainder suspended</field></block>
                </value>
                <next>
                  <block type="instruction">
                    <value name="TEXT">
                      <block type="text"><field name="TEXT">Place weights on object until it breaks</field></block>
                    </value>
                    <next>
                      <block type="observe_outcome">
                        <field name="TYPE">WEIGHT</field>
                        <field name="LABEL">total_weight_at_break</field>
                        <field name="MEASUREMENTS">breakage_points</field>
                        <field name="OBJECT">test_piece</field>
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
