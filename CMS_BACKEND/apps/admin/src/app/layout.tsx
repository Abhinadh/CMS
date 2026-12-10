import "./globals.css";

const inter = { className: "font-sans" };

export const metadata = {
  title: process.env.NEXT_PUBLIC_CMS_NAME || "Core CMS",
  description: "A configurable content management platform for any project.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full scroll-smooth" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen antialiased`}>
        {children}
      </body>
    </html>
  );
}
