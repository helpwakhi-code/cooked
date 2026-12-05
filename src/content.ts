export const brand = {
  name: 'ARIS',
  fullName: 'ARIS ATTORNEYS AT LAW',
  tagline: 'COUNSEL WITH CONVICTION.',
  short: 'ARIS',
  year: new Date().getFullYear(),
  fictional: 'A fictional law firm portfolio concept.',
  phone: '78268836',
  phoneHref: '+26878268836',
  email: 'helpwakhi@gmail.com',
  location: 'Mbabane, Eswatini',
  hours: 'Monday – Friday · 08:00 – 17:00',
};

export type StationId =
  | 'home'
  | 'about'
  | 'corporate'
  | 'litigation'
  | 'contracts'
  | 'case-management'
  | 'consultations'
  | 'contact';

export interface Station {
  id: StationId;
  index: number;
  sceneNumber: string;
  navLabel: string;
  stage: string;
  title: string;
  eyebrow: string;
  intro: string;
  items: string[];
  note?: string;
  progress: number;
}

export const stations: Station[] = [
  {
    id: 'home',
    index: 0,
    sceneNumber: '01',
    navLabel: 'Home',
    stage: 'Reception',
    title: 'Counsel with conviction.',
    eyebrow: 'Attorneys at law · Mbabane',
    intro:
      'A fictional law firm portfolio concept. Aris brings corporate law, litigation, contract drafting, consultations and case management together under one calm, considered standard.',
    items: [
      'Corporate Law',
      'Litigation & Disputes',
      'Contract Drafting',
      'Legal Consultations',
      'Case Management',
    ],
    progress: 0.035,
  },
  {
    id: 'about',
    index: 1,
    sceneNumber: '02',
    navLabel: 'About',
    stage: 'The chambers',
    title: 'A practice built on clarity.',
    eyebrow: 'About Aris',
    intro:
      'Aris is a fictional law firm created as a portfolio concept. We present a modern practice shaped by close attention, plain-language counsel and calm advocacy.',
    items: [],
    progress: 0.255,
  },
  {
    id: 'corporate',
    index: 2,
    sceneNumber: '03',
    navLabel: 'Corporate',
    stage: 'Corporate law office',
    title: 'Structure that stands.',
    eyebrow: 'Corporate Law',
    intro:
      'Considered counsel for the decisions that shape a company — from incorporation and governance to transactions and growth.',
    items: [
      'Company formation',
      'Corporate governance',
      'Shareholder agreements',
      'Regulatory compliance',
      'Commercial advisory',
      'Transaction support',
    ],
    note: 'Illustrative service scope for a fictional portfolio concept.',
    progress: 0.43,
  },
  {
    id: 'litigation',
    index: 3,
    sceneNumber: '04',
    navLabel: 'Litigation',
    stage: 'Litigation boardroom',
    title: 'Advocacy with poise.',
    eyebrow: 'Litigation & Disputes',
    intro:
      'Measured, prepared advocacy for commercial disputes — in negotiation, mediation, arbitration and the courts.',
    items: [
      'Commercial litigation',
      'Contract disputes',
      'Arbitration',
      'Mediation',
      'Court representation',
      'Enforcement',
    ],
    note: 'Illustrative service scope for a fictional portfolio concept.',
    progress: 0.6,
  },
  {
    id: 'contracts',
    index: 4,
    sceneNumber: '05',
    navLabel: 'Contracts',
    stage: 'Contract studio',
    title: 'Every clause, considered.',
    eyebrow: 'Contract Drafting',
    intro:
      'Clear, durable agreements that allocate risk deliberately and read cleanly when it matters most.',
    items: [
      'Contract drafting',
      'Contract review',
      'Negotiation support',
      'Commercial agreements',
      'Confidentiality agreements',
      'Licensing & terms',
    ],
    note: 'Illustrative service scope for a fictional portfolio concept.',
    progress: 0.745,
  },
  {
    id: 'case-management',
    index: 5,
    sceneNumber: '06',
    navLabel: 'Case Management',
    stage: 'Case management centre',
    title: 'Every matter, in order.',
    eyebrow: 'Case Management',
    intro:
      'A disciplined file from first instruction to final closure — with clear ownership, deadlines and reporting throughout.',
    items: [
      'Matter intake',
      'Document management',
      'Deadline tracking',
      'Client reporting',
      'Secure records',
      'Matter closure',
    ],
    note: 'Illustrative service scope for a fictional portfolio concept.',
    progress: 0.855,
  },
  {
    id: 'consultations',
    index: 6,
    sceneNumber: '07',
    navLabel: 'Consultations',
    stage: 'Consultation library',
    title: 'A considered first step.',
    eyebrow: 'Legal Consultations',
    intro:
      'A focused conversation to understand the issue, map the options and decide the next move with confidence.',
    items: [
      'Initial consultation',
      'Legal opinions',
      'Risk assessment',
      'Transaction support',
      'Retained counsel',
      'Case strategy',
    ],
    note: 'Illustrative service scope for a fictional portfolio concept.',
    progress: 0.96,
  },
  {
    id: 'contact',
    index: 7,
    sceneNumber: '08',
    navLabel: 'Contact',
    stage: 'Client care',
    title: 'Begin a conversation.',
    eyebrow: 'Contact · Client care',
    intro:
      'Tell us about the matter. Your enquiry is recorded for the Aris team and treated with discretion.',
    items: [],
    progress: 0.998,
  },
];

export const about = {
  whoWeAre:
    'Aris is a fictional law firm created as a portfolio concept. We present a modern practice built around corporate law, litigation, contract drafting, legal consultations and case management.',
  approach:
    'We pair close attention to detail with plain-language counsel, so clients can make decisions with confidence and move forward without unnecessary uncertainty.',
  mission:
    'To bring clarity, precision and calm advocacy to every matter we are entrusted with.',
  vision:
    'To be the considered voice clients turn to when the stakes are high and the detail matters.',
  values:
    'Clarity, discretion, rigour and responsiveness — held together by a genuine duty of care.',
  fictionNote:
    'Aris is a fictional law firm created for portfolio and demonstration purposes. It is not a registered legal practice and nothing on this site constitutes legal advice.',
};

export const serviceCategories = [
  'Corporate Law',
  'Litigation & Disputes',
  'Contract Drafting',
  'Legal Consultations',
  'Case Management',
  'General Enquiry',
] as const;

export type ServiceCategory = (typeof serviceCategories)[number];

export const contactCopy = {
  heading: 'Begin a conversation.',
  intro:
    'Complete the form below and your enquiry will be recorded for the Aris team. Fields marked with an asterisk are required.',
  fictionNotice:
    'Aris is a fictional law firm portfolio concept. Enquiries submitted here are stored for demonstration purposes only and do not create a lawyer–client relationship.',
};

export const contactDetails = {
  phone: brand.phone,
  phoneHref: brand.phoneHref,
  email: brand.email,
  location: brand.location,
  hours: brand.hours,
};

export const sceneOrder = stations.map((station) => station.id);
