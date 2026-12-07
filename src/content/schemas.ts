import { z } from 'zod';

export const MediaSchema = z.object({
  src: z.string().min(1),
  alt: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  blurDataURL: z.string().min(1).optional(),
});

export const ProjectServiceSchema = z.enum([
  'Design',
  'Frontend',
  'Backend',
  'AI/ML',
  'Cloud',
  'Research',
]);

export const ProjectTypeSchema = z.enum(['product', 'client', 'research', 'experiment']);

export const ProjectSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  year: z.number().int(),
  client: z.string().min(1),
  location: z.string().min(1).optional(),
  services: z.array(ProjectServiceSchema).min(1),
  type: ProjectTypeSchema,
  summary: z.string().min(1).max(200),
  role: z.string().min(1),
  problem: z.string().min(1),
  solution: z.string().min(1),
  outcome: z.string().min(1),
  features: z.array(z.string().min(1)).optional(),
  decisions: z
    .array(
      z.object({
        title: z.string().min(1),
        rationale: z.string().min(1),
      }),
    )
    .min(2)
    .max(4)
    .optional(),
  metrics: z
    .array(
      z.object({
        label: z.string().min(1),
        value: z.string().min(1),
        source: z.string().min(1),
      }),
    )
    .optional(),
  stack: z.array(z.string().min(1)).min(1),
  links: z.object({
    live: z.string().url().optional(),
    repo: z.string().url().optional(),
    paper: z.string().url().optional(),
  }),
  media: z.object({
    cover: MediaSchema,
    preview: MediaSchema.optional(),
    gallery: z.array(MediaSchema).optional(),
  }),
  accent: z
    .string()
    .regex(/^#([0-9a-f]{6})$/i)
    .optional(),
  featured: z.boolean().default(false),
  order: z.number(),
});

export const CertificationSchema = z.object({
  name: z.string().min(1),
  issuer: z.string().min(1),
  issued: z.string().regex(/^\d{4}-\d{2}$/),
  credentialUrl: z.string().url(),
  credentialId: z.string().optional(),
});

export const ExperienceItemSchema = z.object({
  id: z.string().min(1),
  period: z.string().min(1),
  title: z.string().min(1),
  organization: z.string().min(1),
  kind: z.enum(['experience', 'education', 'achievement', 'publication']),
  summary: z.string().min(1),
  url: z.string().url().optional(),
});

export const LabItemSchema = z.object({
  id: z.enum(['decision-boundary', 'signal-tuner']),
  code: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  demonstrates: z.string().min(1),
  controlsHint: z.string().min(1),
});

export type MediaAsset = z.infer<typeof MediaSchema>;
export type ProjectService = z.infer<typeof ProjectServiceSchema>;
export type ProjectType = z.infer<typeof ProjectTypeSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type Certification = z.infer<typeof CertificationSchema>;
export type ExperienceItem = z.infer<typeof ExperienceItemSchema>;
export type LabItem = z.infer<typeof LabItemSchema>;
