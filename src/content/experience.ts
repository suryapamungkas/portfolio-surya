import { ExperienceItemSchema, type ExperienceItem } from './schemas';

const rawExperience: ExperienceItem[] = [
  {
    id: 'exp-pegiat-ekspor-nusantara',
    period: 'Sep 2025 – Dec 2025',
    title: 'Full Stack Developer Intern',
    organization: 'PT Pegiat Ekspor Nusantara · Surabaya, Indonesia',
    kind: 'experience',
    summary:
      'Built responsive web applications and Python RESTful APIs to streamline cross-border export-import operations, client inquiries, product catalog management, and international shipping tracking.',
  },
  {
    id: 'ach-digdaya-hackathon-2026',
    period: '2026',
    title: 'National Semi-Finalist — DIGDAYA X HACKATHON 2026',
    organization: 'Pusat Inovasi Digital Indonesia (Bank Indonesia, OJK, ASPI)',
    kind: 'achievement',
    summary:
      'Selected as a National Semi-Finalist after architecting a full-stack digital solution combining applied AI capabilities and cloud services for real-world financial and MSME challenges.',
  },
  {
    id: 'edu-upn-veteran-jatim',
    period: 'Aug 2023 – Aug 2027 (Expected)',
    title: 'B.Sc. Informatics (GPA 3.6 / 4.0)',
    organization: 'Universitas Pembangunan Nasional "Veteran" Jawa Timur · Surabaya',
    kind: 'education',
    summary:
      'Undergraduate focus in Full Stack Development, Software Engineering, Artificial Intelligence, Machine Learning, Data Science, and Cloud Computing.',
  },
];

export const experienceItems: ExperienceItem[] = rawExperience.map((item) =>
  ExperienceItemSchema.parse(item),
);
