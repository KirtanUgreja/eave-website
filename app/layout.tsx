import type { Metadata, Viewport } from "next";
import "./font.css";
import "./globals.css";

const about = "Slide along the edges of your Mac's trackpad to change volume and brightness, skip through a video or open an app. Free and open source.";
export const metadata: Metadata = {
  metadataBase: new URL("https://eave-one.vercel.app"),
  title: "Eave for Mac: your trackpad has edges",
  description: about,
  icons: "/icon.webp",
  openGraph: { title: "Your trackpad has edges", description: about, images: "/icon.png" },
};
export const viewport: Viewport = { themeColor: "#2a2b2f" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
