import React from "react";
import { getTokens } from "./tokens";
import type { Theme } from "./tokens";
import { verdictListing } from "./data";

export interface VerdictBlockProps {
  theme?: Theme;
  /** Hide the trailing explanatory note. */
  showNote?: boolean;
}

/**
 * The eight-conjunct verdict, as real text rather than an image so it stays selectable
 * and searchable. Each term sits beside what satisfies it: the conjunction is the
 * argument, and the annotations are the reason each conjunct is cheap to add and
 * expensive to satisfy.
 */
export const VerdictBlock: React.FC<VerdictBlockProps> = ({
  theme = "light",
  showNote = true,
}) => {
  const t = getTokens(theme);

  const row: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) 200px",
    columnGap: 16,
    alignItems: "baseline",
    padding: "5px 0",
    borderTop: `1px solid ${t.hairline}`,
  };

  return (
    <div style={{ margin: "2.25rem 0" }}>
      <div style={{ background: t.card, borderRadius: 12, padding: 20 }}>
        <div
          style={{
            fontFamily: t.fontSans,
            fontSize: 12.5,
            fontWeight: 600,
            color: t.ink,
          }}
        >
          {verdictListing.title}
        </div>
        <div
          style={{
            fontFamily: t.fontSans,
            fontSize: 11,
            color: t.faint,
            marginTop: 3,
            marginBottom: 14,
          }}
        >
          {verdictListing.sub}
        </div>

        <div
          style={{
            fontFamily: t.fontMono,
            fontSize: 12.5,
            color: t.amber,
            paddingBottom: 6,
          }}
        >
          {verdictListing.head}
        </div>

        {verdictListing.terms.map((term, i) => (
          <div key={term.term} style={row}>
            <div style={{ fontFamily: t.fontMono, fontSize: 12.5, color: t.ink }}>
              <span style={{ color: t.faint }}>{i === 0 ? "    " : "and "}</span>
              {term.term}
            </div>
            <div
              style={{
                fontFamily: t.fontSans,
                fontSize: 11,
                lineHeight: 1.35,
                color: term.always ? t.verified : t.faint,
                textAlign: "right",
              }}
            >
              {term.always && (
                <strong style={{ fontWeight: 600, letterSpacing: ".05em" }}>
                  ALWAYS ON{" · "}
                </strong>
              )}
              {term.note}
            </div>
          </div>
        ))}
      </div>

      {showNote && (
        <p
          style={{
            marginTop: 13,
            fontFamily: t.fontSans,
            fontSize: 13,
            lineHeight: 1.4,
            color: t.faint,
          }}
        >
          {verdictListing.note}
        </p>
      )}
    </div>
  );
};
