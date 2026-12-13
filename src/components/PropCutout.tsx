import {
  PROPS_SHEET_H,
  PROPS_SHEET_URL,
  PROPS_SHEET_W,
  PROP_BOXES,
  type PropKey,
} from "@/lib/gelato";

interface PropCutoutProps {
  propKey: PropKey;
  width: number;
  rotation?: number;
  className?: string;
}

export default function PropCutout({
  propKey,
  width,
  rotation = 0,
  className = "",
}: PropCutoutProps) {
  const box = PROP_BOXES[propKey];
  const scale = width / box.w;
  const height = box.h * scale;

  return (
    <div
      className={`prop-cutout ${className}`.trim()}
      aria-hidden="true"
      style={{
        width: `${width}px`,
        height: `${height}px`,
        backgroundImage: `url("${PROPS_SHEET_URL}")`,
        backgroundSize: `${PROPS_SHEET_W * scale}px ${PROPS_SHEET_H * scale}px`,
        backgroundPosition: `${-box.x * scale}px ${-box.y * scale}px`,
        transform: rotation !== 0 ? `rotate(${rotation}deg)` : undefined,
      }}
    />
  );
}
