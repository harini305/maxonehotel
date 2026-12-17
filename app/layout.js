import './globals.css';
import localFont from 'next/font/local';
const head = localFont({ src: './fonts/unbounded.woff2', variable: '--f-head', weight: '600', display: 'swap' });
const body = localFont({ src: './fonts/rethink.woff2', variable: '--f-body', weight: '400 600', display: 'swap' });
export const metadata = {
  title: 'MaxOne Hotel Ubud | Pop-art hotel in Ubud, Bali',
  description: 'A 66-room pop-art hotel on Jl Raya Pengosekan, Ubud, 800 metres from the Monkey Forest, with a rooftop pool, restaurant and bar.',
};
export const viewport = { themeColor: '#17503A' };
export default function Layout({ children }) {
  return (<html lang="en" className={`${head.variable} ${body.variable}`} suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: "history.scrollRestoration='manual'" }} /></head>
    <body>{children}</body></html>);
}
