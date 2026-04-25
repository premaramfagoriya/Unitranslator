import type { Metadata } from "next";
import "./globals.css";
import { SessionProvider } from "next-auth/react";
import { Toaster } from "react-hot-toast";
import { SidebarProvider } from "@/lib/sidebar-context";
import { SocketProvider } from "@/lib/socket-context";

export const metadata: Metadata = {
  title: "UniTranslater - Real-time Language Translation",
  description: "Translate and chat in real-time with automatic language translation",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col antialiased">
        <SessionProvider>
          <SocketProvider>
            <SidebarProvider>
              {children}
              <Toaster position="bottom-right" />
            </SidebarProvider>
          </SocketProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
