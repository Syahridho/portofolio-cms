import { getUserCertificates } from "@/services/certificate.service";
import AllCertificatesClient from "./AllCertificatesClient";

export const revalidate = 0;

async function getCertificates() {
  const data = await getUserCertificates();
  return (data?.items || []).map((cert) => ({
    id: cert.id,
    name:
      typeof cert.name === "string"
        ? cert.name
        : cert.name?.id || cert.name?.en || "",
    image: cert.image || "https://placehold.co/600x400/png?text=No+Image",
    month: cert.month,
    year: cert.year,
    category: cert.category || "Other",
  }));
}

export default async function AllCertificatesPage() {
  const certificates = await getCertificates();
  return <AllCertificatesClient certificates={certificates} />;
}
