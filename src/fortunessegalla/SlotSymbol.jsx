import { WILD } from "./gameRules.js";

// Square cutouts in the atlas. Each icon has a slightly different gutter.
const atlasSize = 1254;
const sprites = {
  "⭐": ["Estrela", 26, 20, 382],
  "🍒": ["Cerejas", 440, 28, 366],
  "💰": ["Saco de moedas", 847, 19, 376],
  "🔔": ["Sino", 22, 421, 392],
  "🍀": ["Trevo", 426, 430, 376],
  "🐉": ["Dragão vermelho", 823, 411, 420],
};

export default function SlotSymbol({ symbol }) {
  if (symbol === WILD) {
    return <span role="img" aria-label="WILD — Dragão de jade" className="slot-symbol slot-symbol-wild" />;
  }

  const [label, x, y, size] = sprites[symbol];
  const range = atlasSize - size;
  return (
    <span
      role="img"
      aria-label={label}
      className="slot-symbol"
      style={{
        backgroundSize: `${100 * atlasSize / size}%`,
        backgroundPosition: `${100 * x / range}% ${100 * y / range}%`,
      }}
    />
  );
}
