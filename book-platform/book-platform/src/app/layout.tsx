import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'الاجتماعيات كما لم ترها من قبل | الأستاذ حماني المحفوظ',
  description: 'كتاب رقمي متميز في مادة الاجتماعيات للثالثة إعدادي - الأسدوس الثاني، للأستاذ حماني المحفوظ',
  keywords: 'اجتماعيات، الثالثة إعدادي، المغرب، تاريخ، جغرافيا، تربية على المواطنة',
  robots: 'noindex, nofollow', // Change to index, follow for homepage only
  openGraph: {
    locale: 'ar_MA',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
      </head>
      <body>{children}</body>
    </html>
  );
}
