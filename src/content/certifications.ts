import { CertificationSchema, type Certification } from './schemas';

// [DRAFT] Verifiable issuer + credentialUrl entries await owner confirmation (docs/OWNER_TODO.md #7).
const rawCertifications: Certification[] = [];

export const certifications: Certification[] = rawCertifications.map((cert) =>
  CertificationSchema.parse(cert),
);
