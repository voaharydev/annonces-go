export type UserRole = "branch_admin" | "super_admin";

export type AnnouncementStatus = "brouillon" | "soumis" | "approuvé" | "rejeté";

export type Branch = {
  id: string;
  name: string;
};

export type Announcement = {
  id: string;
  branch_id: string;
  target_sunday: string;
  sujet: string;
  verset: string | null;
  corps: string;
  event_date: string | null;
  location: string | null;
  file_url: string | null;
  status: AnnouncementStatus;
  created_at: string;
  updated_at: string;
};

export type AnnouncementPayload = Omit<
  Announcement,
  "id" | "created_at" | "updated_at"
>;
