import MobileAnnouncementForm from "@/components/announcements/MobileAnnouncementForm";
import SaisieShell from "@/components/layout/SaisieShell";

export default function CreateAnnouncementPage() {
  return (
    <SaisieShell
      title="Créer une annonce"
      description="Formulaire en 3 étapes — contexte, contenu et logistique."
      withFormActions
    >
      <MobileAnnouncementForm />
    </SaisieShell>
  );
}
