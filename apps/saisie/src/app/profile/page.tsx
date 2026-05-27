import SaisieShell from "@/components/layout/SaisieShell";
import Card from "@/components/ui/Card";

export default function ProfilePage() {
  return (
    <SaisieShell
      title="Profil"
      description="Votre compte et les préférences de saisie."
    >
      <Card>
        <p className="text-sm text-slate-600">
          Connexion et préférences utilisateur à venir. En attendant, les annonces
          sont enregistrées via la clé publique Supabase (MVP).
        </p>
      </Card>
    </SaisieShell>
  );
}
