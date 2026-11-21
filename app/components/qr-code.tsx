import QRCode from "qrcode";

export function QrCode({ url }: { url: string }) {
  const { size, data } = QRCode.create(url).modules;
  const path = Array.from(data, (dark, index) =>
    dark ? `M${index % size} ${Math.floor(index / size)}h1v1h-1z` : "",
  ).join("");

  return (
    <svg className="qr-code" viewBox={`-4 -4 ${size + 8} ${size + 8}`} shapeRendering="crispEdges" aria-hidden>
      <path d={path} fill="currentColor" />
    </svg>
  );
}
