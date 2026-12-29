
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import ChatbotWidget from "@/components/chatbot/ChatbotWidget";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Digha Physical Academy | Patna",
    template: "%s | Digha Physical Academy",
  },
  description:
    "Digha Physical Academy, Digha, Patna, Bihar. Physical training, discipline and guided preparation.",
  applicationName: "Digha Physical Academy",
  keywords: [
    "Digha Physical Academy",
    "Physical Academy",
    "Physical Training",
    "Digha Patna",
    "Patna Bihar",
  ],
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html
      lang="hi"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <ChatbotWidget />
      </body>
    </html>
  );
}
