import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'JobApply — Application Copilot',
  description: 'Apply smarter, not harder.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
