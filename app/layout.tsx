import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Manga Storyboard Artist',
  description: 'AI-powered manga layout generator',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.className}>
      <body className="bg-[#f5f5f0] text-[#1a1a1a]" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
