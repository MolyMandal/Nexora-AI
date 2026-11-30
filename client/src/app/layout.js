
import "./globals.css";

export const metadata = {
  title: "Nexora AI | Your Intelligent Workspace",
  description:
    "Chat, create, solve and explore with Nexora AI, your intelligent AI assistant.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased" data-scroll-behavior="smooth">
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
