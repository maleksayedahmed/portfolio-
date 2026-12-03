/**
 * What can be edited in the admin panel. Each collection (and the Profile / Settings pages) is
 * described here once; the forms and lists are generated from these definitions.
 * Field names match the old Laravel portfolio's database columns, so moving to PHP later is a direct import.
 *
 * Field types: text, textarea, url, email, number, month, color, toggle, select, icon, tags, lines,
 *              image, images, file, rows, slug, sections
 */
import { SOCIAL_ICONS } from '../core/icons.js';

const PUBLISHED = { key: 'is_published', label: 'Show on the website', type: 'toggle', default: true };
const NOTE = { key: 'admin_note', label: 'Private note', type: 'text', help: 'A reminder for yourself — shown only in the admin panel (it is still saved in the public data file, so keep it harmless).' };

export const COLLECTION_SCHEMAS = {
  projects: {
    label: 'Projects',
    singular: 'project',
    icon: 'folder',
    titleField: 'title',
    subtitle: (p) => [p.category, p.year].filter(Boolean).join(' · '),
    flags: ['featured'],
    defaults: { status: 'completed', technologies: [], features: [], gallery: [], featured: false, cover_color: '#4f46e5' },
    fields: [
      { key: 'title', label: 'Project name', type: 'text', required: true },
      { key: 'slug', label: 'Link name', type: 'slug', from: 'title', help: 'Used in the page address: project.html?slug=…', half: true },
      { key: 'category', label: 'Category', type: 'text', suggest: 'projects.category', help: 'Projects are filtered by category on the site.', half: true },
      { key: 'description', label: 'Short summary', type: 'textarea', rows: 3, required: true, help: 'One or two sentences — shown on the project card.' },
      { key: 'content', label: 'Full description', type: 'textarea', rows: 9, help: 'Shown on the project page. Leave a blank line between paragraphs.' },
      { key: 'features', label: 'Key features', type: 'lines', rows: 6, help: 'One feature per line.' },
      { key: 'technologies', label: 'Built with', type: 'tags', suggest: 'projects.technologies', help: 'Press Enter or comma after each one.' },
      { key: 'cover_image', label: 'Cover image', type: 'image', help: 'Screenshot or mock-up, ideally 1600×1000. Leave empty to show a generated cover in the colour below.' },
      { key: 'cover_color', label: 'Generated cover colour', type: 'color', half: true },
      { key: 'icon', label: 'Cover icon', type: 'icon', half: true, help: 'Leave empty to pick one from the category.' },
      { key: 'gallery', label: 'Screenshots', type: 'images', help: 'Shown on the project page. You can upload several at once.' },
      { key: 'client', label: 'Client / company', type: 'text', half: true },
      { key: 'role', label: 'My role', type: 'text', half: true, help: 'e.g. Lead backend developer' },
      { key: 'year', label: 'Year', type: 'text', half: true },
      { key: 'status', label: 'Status', type: 'select', half: true, options: [
        { value: 'completed', label: 'Completed' },
        { value: 'maintained', label: 'Live & maintained' },
        { value: 'in_progress', label: 'In progress' },
        { value: 'archived', label: 'Archived' },
      ] },
      { key: 'live_url', label: 'Live site link', type: 'url', half: true },
      { key: 'github_url', label: 'Source code link', type: 'url', half: true, help: 'Only for public repositories.' },
      { key: 'featured', label: 'Featured project', type: 'toggle', half: true, help: 'Featured projects get a big cover at the top of the home page; the rest are listed below them.' },
      { ...PUBLISHED, half: true },
      NOTE,
    ],
  },

  services: {
    label: 'Services',
    singular: 'service',
    icon: 'layers',
    titleField: 'title',
    subtitle: (s) => s.description,
    defaults: { icon: 'code' },
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'icon', label: 'Icon', type: 'icon' },
      { key: 'description', label: 'Description', type: 'textarea', rows: 3 },
      PUBLISHED,
    ],
  },

  skills: {
    label: 'Skills',
    singular: 'skill',
    icon: 'code',
    titleField: 'name',
    subtitle: (s) => s.category,
    groupBy: 'category',
    defaults: {},
    fields: [
      { key: 'name', label: 'Skill', type: 'text', required: true },
      { key: 'category', label: 'Group', type: 'text', suggest: 'skills.category', help: 'Skills are shown in cards, one per group.' },
      { key: 'highlight', label: 'Highlight this skill', type: 'toggle', help: 'Shown in the accent colour.' },
      PUBLISHED,
    ],
  },

  experiences: {
    label: 'Experience',
    singular: 'position',
    icon: 'briefcase',
    titleField: 'role',
    subtitle: (x) => [x.company, x.location].filter(Boolean).join(' · '),
    defaults: { highlights: [], is_current: false },
    fields: [
      { key: 'role', label: 'Job title', type: 'text', required: true, half: true },
      { key: 'company', label: 'Company', type: 'text', half: true },
      { key: 'location', label: 'Location', type: 'text', help: 'e.g. Riyadh, Saudi Arabia · Remote' },
      { key: 'start_date', label: 'Started', type: 'month', half: true },
      { key: 'end_date', label: 'Ended', type: 'month', half: true },
      { key: 'is_current', label: 'I work here now', type: 'toggle' },
      { key: 'description', label: 'Summary', type: 'textarea', rows: 3 },
      { key: 'highlights', label: 'Highlights', type: 'lines', rows: 5, help: 'One achievement per line.' },
      PUBLISHED,
      NOTE,
    ],
  },

  certificates: {
    label: 'Education & certificates',
    singular: 'credential',
    icon: 'award',
    titleField: 'title',
    subtitle: (c) => [c.issuer, c.issue_date].filter(Boolean).join(' · '),
    defaults: { kind: 'certificate' },
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'kind', label: 'Type', type: 'select', half: true, options: [
        { value: 'education', label: 'Education / degree' },
        { value: 'certificate', label: 'Certificate' },
      ] },
      { key: 'issuer', label: 'Issued by', type: 'text', half: true },
      { key: 'issue_date', label: 'Date', type: 'month', half: true },
      { key: 'expiry_date', label: 'Expires', type: 'month', half: true },
      { key: 'credential_id', label: 'Credential ID', type: 'text', half: true },
      { key: 'certificate_url', label: 'Verification link', type: 'url', half: true },
      { key: 'description', label: 'Description', type: 'textarea', rows: 3 },
      PUBLISHED,
      NOTE,
    ],
  },
};

export const PROFILE_FIELDS = [
  { type: 'heading', label: 'Who you are' },
  { key: 'name', label: 'Full name', type: 'text', required: true, half: true },
  { key: 'short_name', label: 'Short name', type: 'text', half: true, help: 'Used in the header and page titles.' },
  { key: 'title', label: 'Job title', type: 'text', half: true },
  { key: 'profile_image', label: 'Photo', type: 'image', half: true },
  { key: 'headline', label: 'Headline', type: 'textarea', rows: 2, help: 'The big line at the top. Put *stars* around words to show them in the accent colour.' },
  { key: 'bio', label: 'Short intro', type: 'textarea', rows: 3, help: 'Shown under the headline.' },
  { key: 'about_heading', label: 'About section heading', type: 'text', placeholder: 'Engineer first, builder always.' },
  { key: 'description', label: 'About me', type: 'textarea', rows: 10, help: 'Leave a blank line between paragraphs. The first paragraph is shown larger.' },
  { key: 'cv_file', label: 'CV (PDF)', type: 'file', accept: 'application/pdf', help: 'Adds a "Download CV" button to the top of the page.' },

  { type: 'heading', label: 'Availability & contact' },
  { key: 'available_for_work', label: 'Show "available for work" badge', type: 'toggle', half: true },
  { key: 'availability_text', label: 'Badge text', type: 'text', half: true },
  { key: 'email', label: 'Email', type: 'email', half: true },
  { key: 'show_email', label: 'Show email on the site', type: 'toggle', half: true },
  { key: 'phone', label: 'Phone', type: 'text', half: true },
  { key: 'show_phone', label: 'Show phone on the site', type: 'toggle', half: true },
  { key: 'location', label: 'Location', type: 'text', half: true },
  { key: 'show_location', label: 'Show location on the site', type: 'toggle', half: true },
  { key: 'contact_heading', label: 'Contact heading', type: 'text', placeholder: "Let's build something that works." },
  { key: 'contact_text', label: 'Contact text', type: 'textarea', rows: 2 },

  { type: 'heading', label: 'Links & numbers' },
  { key: 'social_links', label: 'Social links', type: 'rows', addLabel: 'Add link', fields: [
    { key: 'icon', label: 'Icon', type: 'select', options: SOCIAL_ICONS.map((v) => ({ value: v, label: v })), width: '140px' },
    { key: 'label', label: 'Label', type: 'text', width: '160px' },
    { key: 'url', label: 'Link', type: 'text', placeholder: 'https://…  or  mailto:…' },
  ] },
  { key: 'stats', label: 'Numbers under the hero', type: 'rows', addLabel: 'Add number', help: 'Write {projects} to show the number of published projects automatically.', fields: [
    { key: 'value', label: 'Value', type: 'text', width: '140px', placeholder: '5+' },
    { key: 'label', label: 'Label', type: 'text', placeholder: 'Years of experience' },
  ] },
];

export const SETTINGS_FIELDS = [
  { type: 'heading', label: 'Look' },
  { key: 'accent_color', label: 'Accent colour', type: 'color', half: true, presets: ['#ff7a45', '#f5b544', '#3ecf8e', '#22c3e6', '#6d7cff', '#a874ff', '#ff5d8f', '#e8e8e8'] },
  { key: 'default_theme', label: 'Default theme', type: 'select', half: true, options: [
    { value: 'dark', label: 'Dark' },
    { value: 'light', label: 'Light' },
  ], help: 'Visitors can still switch with the sun/moon button.' },
  { type: 'heading', label: 'Sections' },
  { key: 'sections', label: 'Show these sections', type: 'sections' },
  { type: 'heading', label: 'Page & contact form' },
  { key: 'site_title', label: 'Browser tab title', type: 'text' },
  { key: 'meta_description', label: 'Search description', type: 'textarea', rows: 2, help: 'Note: link previews (WhatsApp, LinkedIn) read the tags written in index.html, not this value.' },
  { key: 'contact_form_endpoint', label: 'Form service address', type: 'url', placeholder: 'https://formspree.io/f/xxxxxxx', help: 'Optional. Without it, the contact form opens the visitor\'s email app. With a free Formspree / Web3Forms endpoint, messages go straight to your inbox.' },
  { key: 'footer_note', label: 'Footer note', type: 'text' },
];

export const SECTION_LABELS = {
  services: 'Services',
  about: 'About',
  skills: 'Skills',
  projects: 'Projects',
  experience: 'Experience',
  certificates: 'Education & certificates',
  contact: 'Contact',
};
