import { CertificationSchema, type Certification } from './schemas';

const rawCertifications: Certification[] = [
  {
    name: 'DIGDAYA Practitioner Phase',
    issuer: 'LPPI',
    issued: '2026-08',
    credentialId: 'f485d32a-cb6b-4fd2-b0ad-23917571c691',
    credentialUrl:
      'https://credsverse.com/credentials/f485d32a-cb6b-4fd2-b0ad-23917571c691?preview=1',
  },
  {
    name: 'DIGDAYA Essential Phase',
    issuer: 'LPPI',
    issued: '2026-08',
    credentialId: '3834df4f-91dd-449a-af9d-c9cfa6f16b3a',
    credentialUrl:
      'https://credsverse.com/credentials/3834df4f-91dd-449a-af9d-c9cfa6f16b3a?preview=1',
  },
  {
    name: 'Belajar Fundamental Generative AI',
    issuer: 'Dicoding Indonesia',
    issued: '2026-07',
    credentialId: 'ERZRLQK7QZYV',
    credentialUrl: 'https://www.dicoding.com/certificates/ERZRLQK7QZYV',
  },
  {
    name: 'Membangun Sistem Machine Learning',
    issuer: 'Dicoding Indonesia',
    issued: '2026-07',
    credentialId: 'JMZVO6JEQXN9',
    credentialUrl: 'https://www.dicoding.com/certificates/JMZVO6JEQXN9',
  },
  {
    name: 'Belajar Penerapan Machine Learning untuk Flutter',
    issuer: 'Dicoding Indonesia',
    issued: '2026-07',
    credentialId: '1OP8RQNWBZQK',
    credentialUrl: 'https://www.dicoding.com/certificates/1OP8RQNWBZQK',
  },
  {
    name: 'Belajar Fundamental Deep Learning',
    issuer: 'Dicoding Indonesia',
    issued: '2026-07',
    credentialId: 'NVP7N0G04ZR0',
    credentialUrl: 'https://www.dicoding.com/certificates/NVP7N0G04ZR0',
  },
  {
    name: 'Belajar Penerapan AI di Aplikasi Web',
    issuer: 'Dicoding Indonesia',
    issued: '2026-07',
    credentialId: 'MR7MW9JMIPYQ',
    credentialUrl: 'https://www.dicoding.com/certificates/MR7MW9JMIPYQ',
  },
  {
    name: 'Belajar Dasar Manajemen Proyek',
    issuer: 'Dicoding Indonesia',
    issued: '2026-06',
    credentialId: '72ZDJNQWJZYW',
    credentialUrl: 'https://www.dicoding.com/certificates/72ZDJNQWJZYW',
  },
  {
    name: 'Belajar Machine Learning untuk Pemula',
    issuer: 'Dicoding Indonesia',
    issued: '2026-06',
    credentialId: '1RXYWJ2VKZVM',
    credentialUrl: 'https://www.dicoding.com/certificates/1RXYWJ2VKZVM',
  },
  {
    name: 'Belajar Dasar Google Cloud',
    issuer: 'Dicoding Indonesia',
    issued: '2026-06',
    credentialId: 'GRX5WM03YZ0M',
    credentialUrl: 'https://www.dicoding.com/certificates/GRX5WM03YZ0M',
  },
  {
    name: 'Prompt Engineering untuk Software Developer',
    issuer: 'Dicoding Indonesia',
    issued: '2026-06',
    credentialId: '0LZ0YMJY3X65',
    credentialUrl: 'https://www.dicoding.com/certificates/0LZ0YMJY3X65',
  },
  {
    name: 'Belajar Membuat Aplikasi Back-End untuk Pemula dengan Google Cloud',
    issuer: 'Dicoding Indonesia',
    issued: '2026-06',
    credentialId: 'QLZ99E4Z7Z5D',
    credentialUrl: 'https://www.dicoding.com/certificates/QLZ99E4Z7Z5D',
  },
  {
    name: 'Belajar Back-End Pemula dengan Python',
    issuer: 'Dicoding Indonesia',
    issued: '2026-06',
    credentialId: 'GRPN7JY68X2M',
    credentialUrl: 'https://www.dicoding.com/certificates/GRPN7JY68X2M',
  },
  {
    name: 'Belajar Dasar UX Design',
    issuer: 'Dicoding Indonesia',
    issued: '2026-05',
    credentialId: '98XW0QQKJXM3',
    credentialUrl: 'https://www.dicoding.com/certificates/98XW0QQKJXM3',
  },
  {
    name: 'Belajar Dasar AI',
    issuer: 'Dicoding Indonesia',
    issued: '2026-05',
    credentialId: 'JLX1VJ4ENZ72',
    credentialUrl: 'https://www.dicoding.com/certificates/JLX1VJ4ENZ72',
  },
  {
    name: 'Belajar Dasar Data Science',
    issuer: 'Dicoding Indonesia',
    issued: '2026-05',
    credentialId: 'QLZ99GVMMZ5D',
    credentialUrl: 'https://www.dicoding.com/certificates/QLZ99GVMMZ5D',
  },
  {
    name: 'Memulai Pemrograman dengan Python',
    issuer: 'Dicoding Indonesia',
    issued: '2026-05',
    credentialId: '1RXYWQE4KZVM',
    credentialUrl: 'https://www.dicoding.com/certificates/1RXYWQE4KZVM',
  },
];

export const certifications: Certification[] = rawCertifications.map((cert) =>
  CertificationSchema.parse(cert),
);
