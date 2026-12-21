import SlotSymbol from "./SlotSymbol.jsx";
import { WILD } from "./gameRules.js";
import "./SlotGrid.css";

function Tile({ symbol, highlighted, locked, dropping, row }) {
  const style = highlighted ? "is-winning" : locked ? "is-locked" : "";
  return (
    <div className={`slot-tile ${style} ${symbol === WILD ? "is-wild" : ""}`}>
      <span className={`slot-face ${dropping ? "slot-replace" : ""}`} style={{ "--row": row }}>
        <SlotSymbol symbol={symbol} />
      </span>
    </div>
  );
}

export default function SlotGrid({ board, danger, highlightedCells }) {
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
    </div>
  );
}
