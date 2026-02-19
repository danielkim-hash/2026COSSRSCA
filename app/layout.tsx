import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Grant Application Evaluator',
  description: 'Internal evaluation portal for grant applications.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
