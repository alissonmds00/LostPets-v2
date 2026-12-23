import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import './globals.css';

// O eixo de largura faz PERDIDO, ENCONTRADO e DOAÇÃO ocuparem a mesma linha no mesmo corpo.
// Versionada em `src/fontes/` (licença em OFL.txt): o build não depende do Google Fonts.
const archivo = localFont({
  src: '../fontes/archivo-latin.woff2',
  weight: '100 900',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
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
