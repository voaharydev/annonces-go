type Props = {
  message: string;
};

export default function EmptyState({ message }: Props) {
  return (
    <p className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)] p-6 text-center text-sm text-slate-600">
      {message}
    </p>
  );
}
