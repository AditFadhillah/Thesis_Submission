import './CodePanel.css';

interface CodePanelProps {
  code: string;
}

const CodePanel = ({ code }: CodePanelProps) => {
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fedt_experiment.py';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="code-panel">
      <div className="panel-toolbar">
        <button className="btn-small" onClick={handleCopy}>Copy</button>
        <button className="btn-small" onClick={handleDownload}>Download .py</button>
      </div>
      <pre className="code-display">
        <code>{code || '# Generated Python code will appear here...'}</code>
      </pre>
    </div>
  );
};

export default CodePanel;
