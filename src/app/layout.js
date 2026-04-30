import './globals.css';

export const metadata = {
  title: 'AI Auto Navigation',
  description: 'Simulasi Algoritma A-Star dengan Mobil',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}