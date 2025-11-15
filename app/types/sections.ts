export type SectionType = "hero" | "text" | "image" | "footer";

export interface SectionConfig {
  id: string;
  type: SectionType;
  title: string;
  subtitle?: string;
  description?: string;
  imageUrl?: string;
  background?: string;
  align?: "left" | "center" | "right";
}