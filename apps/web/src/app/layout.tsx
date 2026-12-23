import type { Metadata, Viewport } from 'next';
import { Archivo } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

// O eixo de largura faz PERDIDO, ENCONTRADO e DOAÇÃO ocuparem a mesma linha no mesmo corpo.
const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  display: 'swap',
  variable: '--fonte-archivo',
});

export const metadata: Metadata = {
  title: { default: 'Lost Pets', template: '%s | Lost Pets' },
  description: 'Anúncios de pets perdidos, encontrados e para doação.',
};

export const viewport: Viewport = { themeColor: '#ffffff', colorScheme: 'light' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={archivo.variable}>
      <body>{children}</body>
    </html>
  );
}
