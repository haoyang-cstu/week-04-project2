import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Recipe Manager",
  description: "Store your favorite recipes and their ingredients.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <nav className="border-b border-gray-200 px-8 py-4">
          <ul className="flex items-center gap-6 text-sm font-medium">
            <li className="mr-2 text-base font-bold">
              <Link href="/">🍳 Recipe Manager</Link>
            </li>
            <li>
              <Link href="/" className="hover:underline">
                Home
              </Link>
            </li>
            <li>
              <Link href="/recipes" className="hover:underline">
                Recipes
              </Link>
            </li>
            <li>
              <Link href="/recipes/new" className="hover:underline">
                Add Recipe
              </Link>
            </li>
          </ul>
        </nav>
        {children}
      </body>
    </html>
  );
}
