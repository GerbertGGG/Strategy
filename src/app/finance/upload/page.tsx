import { PageHeader } from "@/components/ui/card";
import { UploadWizard } from "@/components/finance/upload-wizard";

export default function UploadPage() {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <PageHeader
        title="SAP-Export hochladen"
        subtitle="Finanzdaten kommen per CSV-Upload ins Tool – keine Echtzeit-Schnittstelle nötig."
        action={
          <a href="/sap-import-vorlage.csv" download className="btn-secondary text-xs">
            Beispiel-CSV herunterladen
          </a>
        }
      />
      <UploadWizard />
    </div>
  );
}
