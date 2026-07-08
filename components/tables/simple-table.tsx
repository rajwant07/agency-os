import type { ReactNode } from "react";
import { SectionHeader } from "@/components/ui";

export function SimpleTable({
  columns,
  rows,
  title,
  description,
  emptyMessage
}: {
  columns: string[];
  rows: ReactNode[][];
  title?: string;
  description?: string;
  emptyMessage?: string;
}) {
  return (
    <div className="overflow-hidden rounded-[30px] bg-card shadow-soft ring-1 ring-border/70">
      {title || description ? (
        <div className="border-b border-border/70 px-5 py-4">
          <SectionHeader title={title ?? ""} description={description} />
        </div>
      ) : null}
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              {columns.map((column) => (
                <th key={column} className="px-4 py-3 font-bold uppercase tracking-[0.12em] text-foreground/55">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && emptyMessage ? (
              <tr className="border-t border-border/70">
                <td colSpan={columns.length} className="px-4 py-8 text-center text-sm text-foreground/55">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr key={index} className="border-t border-border/70 transition hover:bg-muted/35">
                  {row.map((cell, cellIndex) => (
                    <td key={`${index}-${cellIndex}`} className="px-4 py-3 text-foreground/78">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
