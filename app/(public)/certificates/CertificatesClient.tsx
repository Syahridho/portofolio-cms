"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/lib/i18n-simple";
import { CertificateImage } from "@/components/certificate-image";
import { CertificateModal } from "@/components/certificate-modal";

interface CertificateItem {
  id: string;
  name: string;
  image: string;
}

interface CertificatesClientProps {
  certificates: CertificateItem[];
}

export default function CertificatesClient({
  certificates,
}: CertificatesClientProps) {
  const { t } = useLocale();
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = (cert: CertificateItem) => {
    setSelectedCert(cert);
    setIsModalOpen(true);
  };

  const closeModal = (open: boolean) => {
    setIsModalOpen(open);
    if (!open) setSelectedCert(null);
  };

  const items = certificates.slice(0, 6);

  return (
    <div className="space-y-8 animate-in fade-in zoom-in duration-500">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">
          {t.certificates.title}
        </h1>
        <p className="text-muted-foreground">{t.certificates.subtitle}</p>
      </div>

      {items.length === 0 ? (
        <div className="flex h-32 items-center justify-center text-muted-foreground">
          Tidak ada sertifikat.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((cert, index) => (
            <div
              key={cert.id}
              className="group relative cursor-pointer overflow-hidden rounded-lg"
              onClick={() => openModal(cert)}
            >
              <div className="aspect-video w-full overflow-hidden bg-muted">
                <CertificateImage
                  src={cert.image}
                  alt={cert.name}
                  priority={index < 3}
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="absolute bottom-2 left-2 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="text-sm font-semibold line-clamp-1">
                  {cert.name}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-center">
        <Button variant="outline" asChild>
          <Link href="/certificates/all">{t.certificates.showAll}</Link>
        </Button>
      </div>

      <CertificateModal
        open={isModalOpen}
        onOpenChange={closeModal}
        certificate={
          selectedCert
            ? { name: selectedCert.name, image: selectedCert.image }
            : null
        }
      />
    </div>
  );
}
