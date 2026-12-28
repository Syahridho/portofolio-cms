import type { Metadata } from "next";
import { Quicksand, Roboto_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { cookies } from "next/headers";
import { initialProfile } from "@/lib/profile-data";

const quicksand = Quicksand({
  variable: "--font-quicksand",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
});

const siteUrl = "https://syahridho.my.id";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Syahridho Arjuna Syahputra",
  url: siteUrl,
  sameAs: [
    initialProfile.socials.linkedin,
    initialProfile.socials.github,
  ].filter(Boolean),
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Syahridho Arjuna Syahputra",
  description:
    "Portofolio Syahridho Arjuna Syahputra menampilkan proyek, keterampilan, sertifikat, dan informasi kontak.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Syahridho Arjuna Syahputra",
    description:
      "Portofolio Syahridho Arjuna Syahputra menampilkan proyek, keterampilan, sertifikat, dan informasi kontak.",
    url: siteUrl,
    siteName: "Syahridho Arjuna Syahputra",
    locale: "id_ID",
    type: "website",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const locale = cookieStore.get("locale")?.value || "en";
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body className={`${quicksand.variable} antialiased font-sans`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}