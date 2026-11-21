import { motionCss } from "./lib/motion";
import type { Metadata } from "next";
import { PanelMotion } from "./components/panel-motion";
import "maplibre-gl/dist/maplibre-gl.css";
import "swiper/css";
import "swiper/css/pagination";
import "./globals.css";
import { asset } from "./lib/asset";

export const metadata: Metadata = {
  title: { default: "DotOne Trip", template: "%s | DotOne Trip" },
  description: "اطلاعات سفر، مسیر و سرگرمی در پنل خودروی دات‌وان",
  icons: { icon: asset("/dotone.svg") },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" data-theme="dark" style={motionCss}>
      <body><PanelMotion>{children}</PanelMotion></body>
    </html>
  );
}
