import { ExperienceItemSchema, type ExperienceItem } from './schemas';

// [DRAFT] Experience, education, and publication entries await verifiable owner details (docs/OWNER_TODO.md #8).
const rawExperience: ExperienceItem[] = [];

export const experienceItems: ExperienceItem[] = rawExperience.map((item) =>
  ExperienceItemSchema.parse(item),
);
