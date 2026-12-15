import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';

export const metadata: Metadata = {
  title: 'OverlaySEO by affynk — Visual SEO, AEO & GEO Optimization',
  description: 'OverlaySEO by affynk: live visual SEO, Answer Engine Optimization (AEO), and Generative Engine Optimization (GEO) platform for modern growth teams.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light">
      <body className="antialiased font-sans">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
