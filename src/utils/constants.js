// System Constants — Career Bridge (Rotaract District 3011)

export const USER_ROLES = {
  EMPLOYER: 'employer',
  JOB_FINDER: 'jobFinder'
};

export const ROTARACT_DISTRICT_URL = 'https://rotaract3011.org';

export const JOB_STATUS = {
  ACTIVE: 'Active',
  CLOSED: 'Closed',
  EXPIRED: 'Expired',
  DRAFT: 'Draft'
};

export const APPLICATION_STATUS = {
  APPLIED: 'Applied',
  UNDER_REVIEW: 'Under Review',
  SHORTLISTED: 'Shortlisted',
  INTERVIEW: 'Interview',
  SELECTED: 'Selected',
  REJECTED: 'Rejected',
  WITHDRAWN: 'Withdrawn'
};

export const RESUME_CONFIG = {
  MAX_COUNT: 4,
  MAX_SIZE_BYTES: 5 * 1024 * 1024, // 5MB free storage safety
  MAX_SIZE_LABEL: '5 MB',
  ALLOWED_EXTENSIONS: ['.pdf', '.doc', '.docx'],
  ALLOWED_MIME_TYPES: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
};

// Google Sheet Identifiers provided in prompt
export const GOOGLE_SHEETS = {
  EMPLOYER_SHEET_ID: '1oaoTZ-ppfkUBYFUhFePBZBHxk8wdmAp4QBUBTrCAwec',
  JOB_FINDER_SHEET_ID: '1yAf6CAIDwME5ziiE1VMzkQo1J2HB8rWrMGCbf894gnA'
};

// Strict OWASP password requirement: 8+ chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_REGEX = /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/;
export const URL_REGEX = /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&//=]*)$/;
