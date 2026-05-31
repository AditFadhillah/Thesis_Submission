import './OutputPanel.css';

interface OutputPanelProps {
  output: string;
}

const OutputPanel = ({ output }: OutputPanelProps) => {
  return (
    <div className="output-panel">
      <div className="panel-toolbar">
        <button className="btn-small">Clear Output</button>
      </div>
      <div className="output-display">
        {output ? (
          <pre>{output}</pre>
        ) : (
          <p className="placeholder">Output will appear here when you run the experiment...</p>
        )}
      </div>
    </div>
  );
};

export default OutputPanel;
