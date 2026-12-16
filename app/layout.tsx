import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const description =
  "A conversation kept to the Bible — its books, verses, people, history, and the life Scripture shapes.";

export const metadata: Metadata = {
  metadataBase: new URL("https://1688.bible"),
  title: "1688.bible",
  description,
  applicationName: "1688.bible",
  alternates: { canonical: "/" },
  openGraph: {
    title: "1688.bible",
    description,
    url: "https://1688.bible",
    siteName: "1688.bible",
    type: "website",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "1688, two iron nails forming a cross beside the wordmark",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "1688.bible",
    description,
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#F8F3F0",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="h-full">
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('1688.theme')==='dark')document.documentElement.dataset.theme='dark'}catch(e){}",
          }}
        />
        {children}
      </body>
    </html>
  );
}
