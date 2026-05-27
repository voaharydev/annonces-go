import type { Announcement } from "@annonces/shared/types/announcements";

export type AnnouncementWithBranch = Announcement & {
  branches: { name: string } | null;
};
