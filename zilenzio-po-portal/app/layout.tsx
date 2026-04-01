import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';

export const metadata: Metadata = {
  title: 'Zilenzio — Inköpsorderverifiering',
  description: 'Verifiera och exportera inköpsorder med AI-assistans',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sv" className="h-full antialiased">
      <body className="min-h-full bg-gray-50">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
