import type { Metadata, Viewport } from "next";
import "./font.css";
import "./globals.css";

const about = "Slide along the edges of your Mac's trackpad to change volume and brightness, skip through a video or open an app. Free and open source.";
export const metadata: Metadata = {
  metadataBase: new URL("https://eave.byku.dev"),
  title: "Eave for Mac: your trackpad has edges",
  description: about,
  authors: [{ name: "Kirtan Ugreja", url: "https://www.kirtanugreja.me/" }],
  icons: "/icon.webp",
  openGraph: { title: "Your trackpad has edges", description: about, images: { url: "/social.png", width: 1280, height: 640, alt: "A glowing trackpad with a job on each edge: brightness, launcher, volume and skip video" } },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#2a2b2f" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
