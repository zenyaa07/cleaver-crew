// Rendering only. Receives a SplitResult and draws the table.
// No data fetching, no API calls.

import type { SplitResult } from './data';

interface Props {
  result: SplitResult;
}

export function SplitTable({ result }: Props) {
  const ef1Label = result.ef1 ? 'EF1 PASS' : 'EF1 FAIL';
  const ef1Class = result.ef1 ? 'ef1-pass' : 'ef1-fail';

  return (
    <div className="split-table-wrap">
      <div className="split-meta">
        <span className="split-time">
          Recorded {new Date(result.recordedAt).toLocaleString()}
        </span>
        <span className={`ef1-badge ${ef1Class}`}>{ef1Label}</span>
      </div>

      <table className="split-table">
        <thead>
          <tr>
            <th>Agent</th>
            <th>Tasks</th>
            <th className="col-cost">Total cost</th>
          </tr>
        </thead>
        <tbody>
          {result.bundles.map((bundle) => (
            <tr key={bundle.agent}>
              <td className="col-agent">{bundle.name}</td>
              <td className="col-tasks">
                {bundle.tasks.length === 0 ? (
                  <span className="no-tasks">none</span>
                ) : (
                  <ul className="task-list">
                    {bundle.tasks.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                )}
              </td>
              <td className="col-cost">{bundle.totalCost}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {!result.ef1 && (
        <div className="ef1-pairs">
          <strong>Failing pairs:</strong>
          <ul>
            {result.pairs
              .filter((p) => !p.ef1)
              .map((p) => (
                <li key={`${p.a}-${p.b}`}>
                  {result.agentNames[p.a]} envies {result.agentNames[p.b]}
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
}
