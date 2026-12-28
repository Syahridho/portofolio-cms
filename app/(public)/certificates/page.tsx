import { getUserCertificates } from "@/services/certificate.service";
import CertificatesClient from "./CertificatesClient";

export const revalidate = 0;

async function getCertificates() {
  const data = await getUserCertificates();
  return (data?.items || [])
    .filter((cert) => cert.isStar === true)
    .slice(0, 6)
    .map((cert) => ({
      id: cert.id,
      name:
        typeof cert.name === "string"
          ? cert.name
          : cert.name?.id || cert.name?.en || "",
      image:
        cert.image || "https://placehold.co/600x400/png?text=No+Image",
    }));
}

export default async function CertificatesPage() {
  const certificates = await getCertificates();
  return <CertificatesClient certificates={certificates} />;
}
