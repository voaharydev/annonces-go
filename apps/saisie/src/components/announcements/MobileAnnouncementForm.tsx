"use client";

import FormActionBar from "@/components/announcements/FormActionBar";
import FileUploadZone from "@/components/upload/FileUploadZone";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Field from "@/components/ui/Field";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import Stepper, { type StepItem } from "@/components/ui/Stepper";
import RichTextEditor from "@/components/announcements/RichTextEditor";
import { supabase } from "@annonces/shared/lib/supabase/client";
import {
  computeTargetSunday,
  mergeEventDateTime,
} from "@annonces/shared/lib/utils/announcement-datetime";
import { isHtmlEffectivelyEmpty } from "@annonces/shared/lib/utils/html";
import type { AnnouncementStatus, Branch } from "@annonces/shared/types/announcements";
import { RotateCcw } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type SetStateAction,
} from "react";

const STEPS: StepItem[] = [
  { id: 1, label: "Contexte" },
  { id: 2, label: "Contenu" },
  { id: 3, label: "Logistique" },
];

type FormState = {
  branchId: string;
  sujet: string;
  verset: string;
  corps: string;
  eventDate: string;
  eventTime: string;
  location: string;
  status: AnnouncementStatus;
};

const initialState: FormState = {
  branchId: "",
  sujet: "",
  verset: "",
  corps: "",
  eventDate: "",
  eventTime: "",
  location: "",
  status: "soumis",
};

function normalizeFormState(prev: Partial<FormState> & Record<string, unknown>): FormState {
  return {
    branchId: String(prev.branchId ?? ""),
    sujet: String(prev.sujet ?? prev.title ?? ""),
    verset: String(prev.verset ?? ""),
    corps: String(prev.corps ?? prev.content ?? ""),
    eventDate: String(prev.eventDate ?? ""),
    eventTime: String(prev.eventTime ?? ""),
    location: String(prev.location ?? ""),
    status: (prev.status as AnnouncementStatus) ?? "soumis",
  };
}

function subscribeOnlineStatus(onStoreChange: () => void) {
  window.addEventListener("online", onStoreChange);
  window.addEventListener("offline", onStoreChange);
  return () => {
    window.removeEventListener("online", onStoreChange);
    window.removeEventListener("offline", onStoreChange);
  };
}

function getOnlineSnapshot() {
  return navigator.onLine;
}

function getOnlineServerSnapshot() {
  return true;
}

function stepIsValid(form: FormState, step: number): boolean {
  if (step === 1) return Boolean(form.branchId && form.sujet.trim());
  if (step === 2) return !isHtmlEffectivelyEmpty(form.corps);
  if (step === 3) return Boolean(form.eventDate && form.location.trim());
  return true;
}

export default function MobileAnnouncementForm({
  lockedBranchId = null,
}: {
  lockedBranchId?: string | null;
}) {
  const [step, setStep] = useState(1);
  const [rawForm, setRawForm] = useState<FormState>(initialState);
  const form = useMemo(
    () => normalizeFormState(rawForm as Partial<FormState> & Record<string, unknown>),
    [rawForm],
  );
  const setForm = useCallback((update: SetStateAction<FormState>) => {
    setRawForm((prev) => {
      const base = normalizeFormState(prev as Partial<FormState> & Record<string, unknown>);
      const next = typeof update === "function" ? update(base) : update;
      return normalizeFormState(next as Partial<FormState> & Record<string, unknown>);
    });
  }, []);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loadingBranches, setLoadingBranches] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const stepRef = useRef<HTMLDivElement>(null);

  const isOnline = useSyncExternalStore(
    subscribeOnlineStatus,
    getOnlineSnapshot,
    getOnlineServerSnapshot,
  );

  useEffect(() => {
    async function loadBranches() {
      setLoadingBranches(true);
      const { data, error: loadError } = await supabase
        .from("branches")
        .select("id, name")
        .order("name", { ascending: true });

      if (loadError) {
        setError(
          loadError.code === "PGRST301" || loadError.message.includes("JWT")
            ? "Clé Supabase invalide. Utilise la clé anon (JWT) legacy dans .env.local."
            : `Impossible de charger les branches (${loadError.message}).`,
        );
        setLoadingBranches(false);
        return;
      }

      const typed = (data ?? []) as Branch[];
      setBranches(typed);
      setForm((prev) => ({
        ...prev,
        branchId: lockedBranchId || prev.branchId || typed[0]?.id || "",
      }));
      setLoadingBranches(false);
    }

    void loadBranches();
  }, [lockedBranchId, setForm]);

  const canGoNext = stepIsValid(form, step);

  const maxReachableStep = useMemo(() => {
    if (stepIsValid(form, 1) && stepIsValid(form, 2) && stepIsValid(form, 3)) return 3;
    if (stepIsValid(form, 1) && stepIsValid(form, 2)) return 2;
    if (stepIsValid(form, 1)) return 1;
    return 1;
  }, [form]);

  function goToStep(next: number) {
    setStep(next);
    requestAnimationFrame(() => {
      stepRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  async function submitAnnouncement() {
    setError(null);
    setSuccess(null);

    if (!isOnline) {
      setError("Connexion requise pour soumettre l'annonce.");
      return;
    }

    if (!form.eventDate) {
      setError("La date de l'événement est requise.");
      return;
    }

    setSaving(true);
    try {
      let fileUrl: string | null = null;

      if (selectedFile) {
        const extension = selectedFile.name.split(".").pop() ?? "bin";
        const path = `${form.branchId}/${Date.now()}-${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage
          .from("announcement-attachments")
          .upload(path, selectedFile, { upsert: false });

        if (uploadError) {
          throw new Error("Échec du téléversement du fichier.");
        }

        const { data } = supabase.storage.from("announcement-attachments").getPublicUrl(path);
        fileUrl = data.publicUrl;
      }

      const eventDateIso = mergeEventDateTime(form.eventDate, form.eventTime);

      const { error: insertError } = await supabase.from("announcements").insert({
        branch_id: form.branchId,
        target_sunday: computeTargetSunday(form.eventDate),
        sujet: form.sujet.trim(),
        verset: form.verset.trim() || null,
        corps: form.corps.trim(),
        event_date: eventDateIso,
        location: form.location.trim() || null,
        status: form.status,
        file_url: fileUrl,
      });

      if (insertError) {
        console.error("announcements.insert", insertError);
        throw new Error(
          insertError.code === "42501"
            ? "Permission refusée. Vérifie que les politiques RLS anon sont appliquées (supabase db push)."
            : `Impossible d'enregistrer l'annonce : ${insertError.message}`,
        );
      }

      setSuccess("Annonce enregistrée et soumise pour validation.");
      setForm({
        ...initialState,
        branchId: branches[0]?.id ?? "",
      });
      setStep(1);
      setSelectedFile(null);
      requestAnimationFrame(() => {
        stepRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Une erreur est survenue durant la soumission.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div ref={stepRef} className="space-y-4">
      <Card className="!p-3 sm:!p-4">
        <Stepper
          steps={STEPS}
          currentStep={step}
          maxReachableStep={maxReachableStep}
          onStepClick={(s) => {
            if (s < step || (s > step && s <= maxReachableStep)) goToStep(s);
          }}
        />
      </Card>

      {!isOnline && (
        <Alert
          variant="offline"
          title="Hors ligne"
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                window.dispatchEvent(new Event(navigator.onLine ? "online" : "offline"))
              }
            >
              <RotateCcw className="size-4" aria-hidden />
              Réessayer
            </Button>
          }
        >
          Pas de connexion internet. La soumission est momentanément indisponible.
        </Alert>
      )}

      {success && (
        <Alert variant="success" title="Annonce enregistrée">
          {success}
        </Alert>
      )}

      {error && (
        <Alert variant="error" title="Erreur">
          {error}
        </Alert>
      )}

      {step === 1 && (
        <Card title="Contexte">
          <div className="space-y-4">
            {loadingBranches ? (
              <div className="space-y-2" aria-busy="true" aria-label="Chargement des branches">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-11 w-full" />
              </div>
            ) : (
              <Field
                label="Branche"
                htmlFor="branchId"
                hint={lockedBranchId ? "Branche fixée selon votre profil." : undefined}
              >
                <Select
                  id="branchId"
                  value={form.branchId}
                  onChange={(e) => setForm((prev) => ({ ...prev, branchId: e.target.value }))}
                  disabled={loadingBranches || Boolean(lockedBranchId)}
                >
                  {!form.branchId && <option value="">Choisir une branche</option>}
                  {branches.map((branch) => (
                    <option value={branch.id} key={branch.id}>
                      {branch.name}
                    </option>
                  ))}
                </Select>
              </Field>
            )}

            <Field
              label="Sujet"
              htmlFor="sujet"
              counter={`${form.sujet.length}/60`}
            >
              <Input
                id="sujet"
                maxLength={60}
                value={form.sujet}
                onChange={(e) => setForm((prev) => ({ ...prev, sujet: e.target.value }))}
                placeholder="Ex: Culte dominical"
              />
            </Field>

            <Field
              label="Verset (optionnel)"
              htmlFor="verset"
              counter={`${form.verset.length}/120`}
            >
              <Input
                id="verset"
                maxLength={120}
                value={form.verset}
                onChange={(e) => setForm((prev) => ({ ...prev, verset: e.target.value }))}
                placeholder="Ex: Jean 3:16"
              />
            </Field>
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card title="Contenu">
          <Field label="Corps" htmlFor="corps" hint="Gras, italique et listes disponibles.">
            <RichTextEditor
              id="corps"
              value={form.corps}
              onChange={(html) => setForm((prev) => ({ ...prev, corps: html }))}
              placeholder="Texte de l'annonce"
            />
          </Field>
        </Card>
      )}

      {step === 3 && (
        <Card title="Logistique et média">
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Date" htmlFor="eventDate">
                <Input
                  id="eventDate"
                  type="date"
                  required
                  value={form.eventDate}
                  onChange={(e) => setForm((prev) => ({ ...prev, eventDate: e.target.value }))}
                />
              </Field>

              <Field label="Heure (optionnel)" htmlFor="eventTime">
                <Input
                  id="eventTime"
                  type="time"
                  value={form.eventTime}
                  onChange={(e) => setForm((prev) => ({ ...prev, eventTime: e.target.value }))}
                />
              </Field>
            </div>

            <Field label="Lieu" htmlFor="location">
              <Input
                id="location"
                required
                value={form.location}
                onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))}
                placeholder="Présentiel, en ligne, etc."
              />
            </Field>

            <Field label="Statut d'envoi" htmlFor="status">
              <Select
                id="status"
                value={form.status}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    status: e.target.value as AnnouncementStatus,
                  }))
                }
              >
                <option value="brouillon">Brouillon</option>
                <option value="soumis">Soumis</option>
              </Select>
            </Field>

            <FileUploadZone value={selectedFile} onFileReady={setSelectedFile} />
          </div>
        </Card>
      )}

      <FormActionBar
        step={step}
        canGoNext={canGoNext}
        saving={saving}
        onBack={() => goToStep(Math.max(1, step - 1))}
        onNext={() => goToStep(Math.min(3, step + 1))}
        onSubmit={() => void submitAnnouncement()}
      />
    </div>
  );
}
