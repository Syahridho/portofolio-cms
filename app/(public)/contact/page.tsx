import React from "react";
import ContactClient from "./ContactClient"; // Import komponen client yang baru dibuat

// Metadata HANYA boleh ada di file server component (tanpa "use client")
export const metadata = {
  title: "Kontak | Syahridho Arjuna Syahputra",
  description: "Hubungi Syahridho Arjuna Syahputra melalui form kontak.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Kontak | Syahridho Arjuna Syahputra",
    description: "Hubungi Syahridho Arjuna Syahputra melalui form kontak.",
    url: "https://syahridho.my.id/contact",
    type: "website",
  },
};

export default function ContactPage() {
  return (
    <>
      <ContactClient />
    </>
  );
}
