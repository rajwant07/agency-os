import type { ReactNode } from "react";

export function SimpleTable({
  columns,
  rows
}: {
  columns: string[];
  rows: ReactNode[][];
}) {
  return (
    <div className="overflow-hidden rounded-[28px] border border-border/70 bg-card/92 shadow-soft backdrop-blur">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[linear-gradient(180deg,rgba(0,244,143,0.08),rgba(0,244,143,0.02))]">
            <tr>
              {columns.map((column) => (
                <th key={column} className="px-4 py-3 font-medium uppercase tracking-[0.12em] text-foreground/62">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index} className="border-t border-border/70 transition hover:bg-muted/35">
                {row.map((cell, cellIndex) => (
                  <td key={`${index}-${cellIndex}`} className="px-4 py-3 text-foreground/82">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
