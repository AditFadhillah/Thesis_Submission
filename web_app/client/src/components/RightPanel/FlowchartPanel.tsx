import './FlowchartPanel.css';

interface FlowchartPanelProps {
  flowchart: string | null;
}

const FlowchartPanel = ({ flowchart }: FlowchartPanelProps) => {
  const handleDownload = () => {
    if (!flowchart || flowchart === 'loading') return;
    const blob = new Blob([flowchart], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'flowchart.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flowchart-panel">
      <div className="panel-toolbar">
        <button className="btn-small" onClick={handleDownload} disabled={!flowchart || flowchart === 'loading'}>
          Download SVG
        </button>
      </div>
      <div className="flowchart-display">
        {!flowchart && (
          <p className="placeholder">Click "Flowchart" to generate and view the experiment flowchart</p>
        )}
        {flowchart === 'loading' && (
          <p className="placeholder">Generating flowchart...</p>
        )}
        {flowchart && flowchart !== 'loading' && (
          <div
            className="svg-container"
            dangerouslySetInnerHTML={{ __html: flowchart }}
          />
        )}
      </div>
    </div>
  );
};

export default FlowchartPanel;

