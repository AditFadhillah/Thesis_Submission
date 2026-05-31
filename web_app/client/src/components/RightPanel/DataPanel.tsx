import { useState, useEffect } from 'react';
import type { MeasurementData, DesignData } from '../../types/fedt';
import './DataPanel.css';

interface DataPanelProps {
  data: MeasurementData[] | undefined;
  designData?: DesignData;
}

const DataPanel = ({ data, designData }: DataPanelProps) => {
  const [editedTables, setEditedTables] = useState<string[][][]>([]);

  useEffect(() => {
    if (data && data.length > 0) {
      setEditedTables(data.map(table => table.rows.map(row => [...row])));
    } else {
      setEditedTables([]);
    }
  }, [data]);

  const getCellValue = (tableIdx: number, rowIdx: number, colIdx: number): string => {
    return editedTables[tableIdx]?.[rowIdx]?.[colIdx] ?? '-';
  };

  const handleCellChange = (tableIdx: number, rowIdx: number, colIdx: number, value: string) => {
    setEditedTables(prev => {
      const next = prev.map(table => table.map(r => [...r]));
      next[tableIdx][rowIdx][colIdx] = value;
      return next;
    });
  };

  const exportCsv = (tableIdx: number) => {
    if (!data || !data[tableIdx]) return;
    const table = data[tableIdx];
    const rows = editedTables[tableIdx];
    
    const escape = (v: string) => {
      if (v.includes(',') || v.includes('"') || v.includes('\n')) {
        return `"${v.replace(/"/g, '""')}"`;
      }
      return v;
    };
    const lines = [
      table.columns.map(escape).join(','),
      ...rows.map(row => row.map(escape).join(',')),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `measurements-${tableIdx + 1}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const hasData = data && data.length > 0;
  const hasDesignData = designData && designData.columns.length > 0 && designData.rows.length > 0;

  if (!hasData && !hasDesignData) {
    return (
      <div className="data-panel">
        <p className="placeholder">
          Run an experiment to see the measurement table here.
          In Evaluate mode, a template table is shown.
          In Execute mode, the actual collected data is displayed.
        </p>
      </div>
    );
  }

  return (
    <div className="data-panel">
      {hasDesignData && (
        <div className="design-section">
          <h3 className="table-title">Experiment Design</h3>
          <div className="panel-toolbar">
            <button className="btn-small" onClick={() => {
              const escape = (v: string) => v.includes(',') || v.includes('"') ? `"${v.replace(/"/g, '""')}"` : v;
              const lines = [
                designData.columns.map(escape).join(','),
                ...designData.rows.map(row => row.map(escape).join(',')),
              ];
              const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'design.csv';
              a.click();
              URL.revokeObjectURL(url);
            }}>Export CSV</button>
          </div>
          <div className="data-table-wrapper">
            <table className="data-table design-table">
              <thead>
                <tr>
                  <th>#</th>
                  {designData.columns.map((col, i) => (
                    <th key={i}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {designData.rows.map((row, rowIdx) => (
                  <tr key={rowIdx}>
                    <td className="row-num">{rowIdx + 1}</td>
                    {row.map((cell, colIdx) => (
                      <td key={colIdx}>
                        <span className="design-value">{cell}</span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {hasData && data!.map((table, tableIdx) => {
        const sampleColumnsCount = table.sample_columns_count ?? 0;
        return (
          <div key={tableIdx} className="measurements-section">
            <h3 className="table-title">
              Measurements {data!.length > 1 ? `(Table ${tableIdx + 1})` : ''}
            </h3>
            <div className="panel-toolbar">
              <button className="btn-small" onClick={() => exportCsv(tableIdx)}>Export CSV</button>
            </div>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    {table.columns.map((col, i) => (
                      <th key={i} className={i < sampleColumnsCount ? 'sample-col' : 'measure-col'}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {editedTables[tableIdx]?.map((_, rowIdx) => (
                    <tr key={rowIdx}>
                      <td className="row-num">{rowIdx + 1}</td>
                      {table.columns.map((_, colIdx) => (
                        <td key={colIdx}>
                          {colIdx < sampleColumnsCount ? (
                            <span className="sample-value">{getCellValue(tableIdx, rowIdx, colIdx)}</span>
                          ) : (
                            <input
                              type="text"
                              className="cell-input"
                              value={getCellValue(tableIdx, rowIdx, colIdx)}
                              onChange={(e) => handleCellChange(tableIdx, rowIdx, colIdx, e.target.value)}
                              placeholder="-"
                            />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default DataPanel;
