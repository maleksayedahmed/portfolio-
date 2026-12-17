export type ProjectCategory =
  | "All"
  | "Healthcare & AI"
  | "SaaS & Platforms"
  | "CRM & Business"
  | "Mobile & APIs"
  | "IoT & DevTools";

export type DiagramVariant =
  | "omnia-his"
  | "gymnex-saas"
  | "warraq-api"
  | "aqar-proptech"
  | "smartup-crm"
  | "whatsapp-gateway"
  | "clinic-suite"
  | "pickchance-b2b"
  | "iot-systems"
  | "mailroom-smtp"
  | "basira-ai";

export interface ProjectImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  index: string;
  title: string;
  subtitle: string;
  organization: string;
  location: string;
  period: string;
  role: string;
  status: "Production" | "Active Build" | "Shipped";
  category: Exclude<ProjectCategory, "All">;
  tags: Exclude<ProjectCategory, "All">[];
  diagram: DiagramVariant;
  coverImage?: string;
  gallery: ProjectImage[];
  summary: string;
  overview: string[];
  challenge: string;
  architecture: string[];
  features: string[];
  deliverables: string[];
  stack: string[];
  externalUrl?: string;
  externalLabel?: string;
  githubUrl?: string;
  highlightMetric: {
    label: string;
    value: string;
  };
  metrics: {
    label: string;
    value: string;
  }[];
  modelCount?: number;
  featured: boolean;
  isPublished: boolean;
  adminNote?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  countryCode: string;
  period: string;
  featured: boolean;
  summary: string;
  highlights: string[];
  stack: string[];
}

export interface CapabilityGroup {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  items: string[];
}

export interface ProfileData {
  fullName: string;
  displayName: string;
  monogram: string;
  title: string;
  shortTitle: string;
  location: string;
  availability: string;
  yearsExperience: string;
  sinceYear: string;
  email: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappHref: string;
  linkedinUrl: string;
  githubUrl: string;
  mostaqlUrl: string;
  cvPath: string;
  portraitPath: string;
  heroSummary: string;
  aboutNarrative: string[];
  metrics: {
    value: string;
    numericTarget?: number;
    suffix?: string;
    label: string;
    detail: string;
  }[];
  education: {
    degree: string;
    institution: string;
    location: string;
    period: string;
    focus: string;
  };
  languages: {
    name: string;
    level: string;
    code: string;
  }[];
  principles: {
    index: string;
    title: string;
    description: string;
  }[];
}

export interface DomainMetric {
  domain: string;
  score: number;
  fullMark: number;
}

export interface PortfolioData {
  updatedAt: string;
  profile: ProfileData;
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  capabilities: CapabilityGroup[];
  domainRadar: DomainMetric[];
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  company?: string;
  topic: string;
  message: string;
  status: "unread" | "read" | "archived";
  createdAt: string;
}

export type StorageBackend = "upstash-redis" | "local-json" | "memory-fallback";
