// SPEERLoom: Weaving Quality - Evaluate warp yarn quality across different looms
// From: SPEERLoom paper - automated weaving

export const speerloomWeavingQuality = {
  name: 'SPEERLoom: Weaving Quality',
  xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="fedt_experiment" x="50" y="50">
    <field name="NAME">evaluate_weaving_quality</field>
    <statement name="BODY">
      <block type="batch_measurements">
        <field name="VAR">quality</field>
        <next>
          <block type="iteration_block">
            <statement name="FACTORS">
              <block type="define_factor">
                <field name="ITERATION_TYPE">PARALLEL</field>
                <field name="NAME">loom_type</field>
                <value name="LEVELS">
                  <block type="lists_create_with">
                    <mutation items="5"></mutation>
                    <value name="ADD0">
                      <block type="loom_type_selector"><field name="LOOM_TYPE">SPEERLoom</field></block>
                    </value>
                    <value name="ADD1">
                      <block type="loom_type_selector"><field name="LOOM_TYPE">Jacq3GLoom</field></block>
                    </value>
                    <value name="ADD2">
                      <block type="loom_type_selector"><field name="LOOM_TYPE">AlbaughLoom</field></block>
                    </value>
                    <value name="ADD3">
                      <block type="loom_type_selector"><field name="LOOM_TYPE">AshfordLoom</field></block>
                    </value>
                    <value name="ADD4">
                      <block type="loom_type_selector"><field name="LOOM_TYPE">TC2Loom</field></block>
                    </value>
                  </block>
                </value>
              </block>
            </statement>
            <statement name="FABRICATE">
              <block type="loom_fab">
                <field name="VAR">woven</field>
                <value name="LOOM_TYPE">
                  <block type="variables_get">
                    <field name="VAR">loom_type</field>
                  </block>
                </value>
                <value name="GEOMETRY">
                  <block type="geometry_file">
                    <field name="FILENAME">basicpattern.csv</field>
                  </block>
                </value>
              </block>
            </statement>
            <statement name="MEASURE">
              <block type="human_judge">
                <field name="MEASUREMENTS">quality</field>
                <value name="OBJECT">
                  <block type="variables_get">
                    <field name="VAR">woven</field>
                  </block>
                </value>
                <value name="ASPECT">
                  <block type="text">
                    <field name="TEXT">number of warp yarns</field>
                  </block>
                </value>
                <next>
                  <block type="human_judge">
                    <field name="MEASUREMENTS">quality</field>
                    <value name="OBJECT">
                      <block type="variables_get">
                        <field name="VAR">woven</field>
                      </block>
                    </value>
                    <value name="ASPECT">
                      <block type="text">
                        <field name="TEXT">ends per inch</field>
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
                    <field name="VAR">quality</field>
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
