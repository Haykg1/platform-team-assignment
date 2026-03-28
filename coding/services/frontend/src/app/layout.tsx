import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Moonshot — Event-Driven Demo',
  description: 'Nx monorepo frontend with Redis SSE updates',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
