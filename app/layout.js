import './globals.css';

export const metadata = {
  title: 'District Outreach Intel Engine',
  description: 'Live district research and outreach messaging workspace.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
