import { useState } from "react";
import SlotSymbol from "./SlotSymbol.jsx";
import { WILD } from "./gameRules.js";
import { paylineHeights } from "./paylineGeometry.js";
import "./SlotGrid.css";

function Tile({ symbol, highlighted, locked, dropping, row, landing }) {
  // The track remounts for each cascade. Keep the pulse through the result render.
  const [pulse] = useState(() => {
    if (!landing || locked || symbol !== WILD) return "";
    return dropping ? "wild-drop" : "wild-roll";
  });
  const style = highlighted ? "is-winning" : locked ? "is-locked" : "";
  return (
    <div className={`slot-tile ${style} ${symbol === WILD ? "is-wild" : ""} ${pulse}`}>
      <span className={`slot-face ${dropping ? "slot-replace" : ""}`} style={{ "--row": row }}>
        <SlotSymbol symbol={symbol} />
      </span>
    </div>
  );
}

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

function Paylines({ lines, duration }) {
  return (
    <div className="paylines" style={{ "--line-time": `${duration}ms` }}>
      {lines.map(({ cells, amount }, index) => {
        const [start, middle, end] = paylineHeights(cells);
        const name = start === end ? `Linha ${(start + 50) / 100}`
          : start < end ? "Diagonal descendente" : "Diagonal ascendente";
        const prize = currency.format(amount);
        return (
          <div
            key={cells.join("-")}
            className="payline"
            style={{ "--line-delay": `${index * duration}ms` }}
            role="img"
            aria-label={`${name}, ${prize}`}
          >
            <svg viewBox="0 0 300 300" aria-hidden="true">
              <g className="payline-beam">
                <path pathLength="1" d={`M50 ${start} L250 ${end}`} stroke="#ff9d00" strokeWidth="7" />
                <path pathLength="1" d={`M50 ${start} L250 ${end}`} stroke="#fffbd6" strokeWidth="3" />
                <circle cx="50" cy={start} r="6" />
                <circle cx="250" cy={end} r="6" />
              </g>
            </svg>
            <span className="payline-prize" style={{ top: `${(middle + 30) / 3}%` }}>
              {prize}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function SlotGrid({ board, danger, highlightedCells, paylines }) {
  const { grid, previous, fillers, duration = 0, id, target } = board;
  const rolling = previous && !target;
  const columns = grid[0].map((_, col) =>
    rolling ? [grid, ...fillers.slice(grid[0].length - 1 - col), previous] : [grid]
  );

  return (
    <div
      className={`slot-grid ${danger ? "is-danger" : ""}`}
      aria-label="Símbolos da rodada"
      aria-busy={Boolean(previous)}
      style={{ "--duration": `${duration}ms` }}
    >
      {columns.map((pages, col) => (
        <div
          key={col}
          className="slot-column"
          style={{ "--col": col, "--travel": `${(1 - pages.length) * 100}%` }}
        >
          <div key={id} className={`slot-track ${rolling ? "is-rolling" : ""}`}>
            {pages.map((page, index) => (
              <div key={index} className="slot-page" aria-hidden={index !== 0}>
                {page.map((row, r) => {
                  const old = previous?.[r][col];
                  const locked = target && (old === target || old === WILD);
                  return (
                    <Tile
                      key={r}
                      symbol={row[col]}
                      landing={index === 0 && Boolean(previous)}
                      row={r}
                      highlighted={index === 0 && highlightedCells.has(`${r}-${col}`)}
                      locked={locked}
                      dropping={target && !locked}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      ))}
      {paylines && <Paylines {...paylines} />}
    </div>
  );
}
