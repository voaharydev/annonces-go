import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";

export default function AnnouncementListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Chargement des annonces">
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i} className="space-y-3">
          <div className="flex justify-between gap-2">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </Card>
      ))}
    </div>
  );
}
