'use client';

import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { AuthProvider } from '@/context/AuthContext';
import './globals.css';

// Metadata can't be used in client components, so we'll add it differently
// export const metadata: Metadata = {
//   title: 'Análisis de Matrices - QR Decomposition & Statistics',
//   description: 'Frontend para análisis de descomposición QR y estadísticas de matrices',
//   keywords: ['matrices', 'QR', 'descomposición', 'estadísticas'],
// };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <head>
        <title>Análisis de Matrices - QR Decomposition & Statistics</title>
        <meta name="description" content="Frontend para análisis de descomposición QR y estadísticas de matrices" />
        <meta name="keywords" content="matrices, QR, descomposición, estadísticas" />
      </head>
      <body>
        <AuthProvider>
          <Header />
          <main className="min-h-screen">
            {children}
          </main>
          <footer className="bg-gray-800 text-gray-300 text-sm p-6 text-center">
            <p>© 2026 Interseguros - Análisis de Matrices | v1.0.0 | Jhon Larry Cruz Porras</p>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
