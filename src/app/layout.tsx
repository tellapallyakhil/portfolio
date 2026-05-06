import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Tellapalli Akhil Kumar — Portfolio",
  description:
    "AI & ML Engineer | Full-Stack Developer. B.Tech CSE (AI/ML) with 8.97 CGPA. Building intelligent systems with Next.js, Python, Flutter, and TensorFlow.",
  keywords: [
    "Tellapalli Akhil Kumar",
    "Portfolio",
    "AI",
    "Machine Learning",
    "Full Stack Developer",
    "Next.js",
    "React",
    "Flutter",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.variable}>
        <div className="grain" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
