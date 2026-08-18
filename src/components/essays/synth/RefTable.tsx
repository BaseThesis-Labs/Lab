import React from "react";
import { getTokens } from "./tokens";
import type { Theme } from "./tokens";
import type { TableSpec } from "./types";

export interface RefTableProps {
  spec: TableSpec;
  theme?: Theme;
  /** Table number, e.g. 3. Omit for an uncaptioned table. */
  n?: number;
}

const STATE_TONES: Record<string, "ok" | "bad" | "muted"> = {
  on: "ok",
  seal: "ok",
  retry: "muted",
  off: "bad",
  dark: "bad",
  escalate: "bad",
  environment: "muted",
};

/**
 * Reference tables (ties, tiers, exits, threat model, routing) rendered from a
 * TableSpec. Hairline rules, no vertical lines, monospace where the column asks for
 * it, and sized to the prose measure rather than to the widest column.
 */
export const RefTable: React.FC<RefTableProps> = ({ spec, theme = "light", n }) => {
  const t = getTokens(theme);

  const cellColor = (value: string, col: TableSpec["columns"][number]) => {
    if (col.stateful) {
      const tone = STATE_TONES[value.trim().toLowerCase()];
      if (tone === "ok") return t.verified;
      if (tone === "bad") return t.refuse;
    }
    if (col.tone === "bad") return t.refuse;
    return t.muted;
  };

  return (
    <div style={{ margin: "2rem 0", fontFamily: t.fontSans }}>
      {(n !== undefined || spec.caption) && (
        <p style={{ margin: "0 0 10px", fontSize: 13, lineHeight: 1.4, color: t.faint }}>
          {n !== undefined && (
            <strong style={{ color: t.ink }}>Table {n}. </strong>
          )}
          <span style={{ color: t.ink }}>{spec.caption}</span>
          {spec.note && <>. {spec.note}</>}
        </p>
      )}
      <div style={{ overflowX: "auto" }}>
        <table
          style={{
            width: "100%",
            minWidth: 520,
            borderCollapse: "collapse",
            fontSize: 13,
            lineHeight: 1.42,
          }}
        >
          <thead>
            <tr>
              {spec.columns.map((c) => (
                <th
                  key={c.key}
                  style={{
                    width: `${c.width}%`,
                    textAlign: "left",
                    verticalAlign: "bottom",
                    padding: "7px 12px 7px 0",
                    fontSize: 11.5,
                    letterSpacing: ".07em",
                    textTransform: "uppercase",
                    color: t.ink,
                    borderTop: `1.6px solid ${t.ink}`,
                    borderBottom: `1px solid ${t.ink}`,
                  }}
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {spec.rows.map((row, i) => (
              <tr key={i}>
                {spec.columns.map((c, j) => (
                  <td
                    key={c.key}
                    style={{
                      padding: "7px 12px 7px 0",
                      verticalAlign: "top",
                      borderBottom:
                        i === spec.rows.length - 1
                          ? `1.6px solid ${t.ink}`
                          : `1px solid ${t.hairline}`,
                      fontFamily: c.mono ? t.fontMono : t.fontSans,
                      fontSize: c.mono ? 11.8 : 13,
                      fontWeight: j === 0 ? 700 : 400,
                      color: j === 0 ? t.ink : cellColor(row[c.key] ?? "", c),
                    }}
                  >
                    {row[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
