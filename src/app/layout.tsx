import type { Metadata } from "next";
import { Hind_Siliguri } from "next/font/google";
import "./globals.css";
import HeaderPage from "./component/header";
import Marquee from "./component/marqueeText";
import Navbar from "./component/navbar";
import Footer from "./component/footer";
import { Suspense } from "react";
import { Toaster } from "react-hot-toast";

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "বাজার দর | আজকের বাজারের দাম",
  description: "বাংলাদেশের নিত্যপ্রয়োজনীয় পণ্যের আজকের বাজারদর এক নজরে দেখুন।",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bn" className={`${hindSiliguri.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <Toaster position="top-right" />
        <HeaderPage />
        <Suspense fallback={<div className="h-12 border-b border-black/10" />}>
          <Navbar />
        </Suspense>
        <Suspense fallback={<div className="h-10 border-b" />}>
          <Marquee />
        </Suspense>
        <main className="site-main flex-1">
          <Suspense
            fallback={
              <div className="container mx-auto px-4 py-12">
                লোড হচ্ছে...
              </div>
            }
          >
            {children}
          </Suspense>
        </main>
        <Footer/>
      </body>
    </html>
  );
}
