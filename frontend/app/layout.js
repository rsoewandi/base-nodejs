import "./globals.css";

export const metadata = {
  title: "App",
  description: "Base app",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <main className="p-4">{children}</main>
      </body>
    </html>
  );
}
