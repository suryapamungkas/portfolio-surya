// [DRAFT] Paraphrased strictly from github.com/suryapamungkas/vehicle-reservation-system README.
import type { Project } from '../schemas';

export const vehicleReservationSystem: Project = {
  slug: 'vehicle-reservation-system',
  title: 'Vehicle Reservation System',
  year: 2026,
  client: 'Technical assessment',
  services: ['Backend', 'Frontend'],
  type: 'product',
  summary:
    'Fullstack Laravel 10 fleet reservation and monitoring system built as a Fullstack Developer Intern technical test for PT Sekawan Media Informatika.',
  role: 'Sole developer (technical test) — MySQL relational schema, multi-level approval workflow, RBAC, dashboard analytics, and Excel exports.',
  problem:
    'Multi-site mining fleet operations require structured reservation tracking across headquarters, branches, and mine sites with two-level supervisor approval, fuel/service history, and audit trails.',
  solution:
    'Built in Laravel 10 and MySQL 8 with role-based access control (admin and multi-level approver roles), Level 1 and Level 2 approval state transitions, vehicle and driver assignment, fuel and maintenance logs, Chart.js analytics views, and formatted Excel reporting via maatwebsite/excel.',
  outcome:
    'Completed fullstack technical assessment submission implementing end-to-end vehicle booking, audit logging, and analytical exports.',
  decisions: [
    {
      title: 'Explicit two-tier approval tables',
      rationale:
        'Modeled booking_code workflows and approval_logs separately from bookings so every Level 1/Level 2 decision leaves a timestamped record.',
    },
    {
      title: 'Server-rendered Blade + Tailwind + Chart.js',
      rationale:
        'Used Laravel Breeze and Vite-bundled Tailwind CSS with Blade views for direct server-validated operations and Excel report downloads.',
    },
  ],
  stack: [
    'PHP 8.1',
    'Laravel 10',
    'MySQL 8.0',
    'Blade',
    'Tailwind CSS',
    'Chart.js',
    'maatwebsite/excel',
  ],
  links: {
    repo: 'https://github.com/suryapamungkas/vehicle-reservation-system',
  },
  media: {
    cover: {
      src: '/media/projects/vehicle-reservation-system/cover.webp',
      alt: 'Abstract geometric artwork representing Vehicle Reservation System: routed dispatch lanes passing through two chartreuse approval gates on a dark dot grid.',
      width: 1600,
      height: 1000,
    },
  },
  accent: '#c8ff4a',
  featured: false,
  order: 14,
};
