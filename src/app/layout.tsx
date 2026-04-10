import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Thakur Academy — AI-Powered Learning Platform",
  description:
    "A world-class AI-powered learning platform for Indian school students. AI tutoring, video lectures, smart test papers, and educational games — all in one premium dashboard.",
  keywords: "education, AI tutor, CBSE, NCERT, online learning, test papers, video lectures",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className="bg-navy-950 text-gray-200 font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
