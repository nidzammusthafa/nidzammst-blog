import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";

import "@styles/globals.css";
import "@styles/notion.css";
import "@styles/prism-theme.css";
import "katex/dist/katex.min.css";
import "prismjs/themes/prism-coy.css";
import "react-notion-x/src/styles.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Blog Notion App Router",
  description: "Blog yang dibangun dengan Next.js App Router dan Notion",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
