import { PASSWORD_REGEX, EMAIL_REGEX, PHONE_REGEX, URL_REGEX, RESUME_CONFIG, PROFILE_PIC_CONFIG } from './constants';

export const validatePassword = (password = '') => {
  const errors = [];
  if (password.length < 8) {
    errors.push('At least 8 characters long');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('At least 1 uppercase letter (A-Z)');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('At least 1 lowercase letter (a-z)');
  }
  if (!/\d/.test(password)) {
    errors.push('At least 1 numerical digit (0-9)');
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    errors.push('At least 1 special character (!@#$%^&* etc.)');
  }

  return {
    isValid: PASSWORD_REGEX.test(password),
    errors,
    strength: errors.length === 0 ? 'strong' : errors.length <= 2 ? 'medium' : 'weak'
  };
};

export const validateEmail = (email = '') => {
  if (!email.trim()) return 'Email address is required';
  if (!EMAIL_REGEX.test(email.trim())) return 'Please enter a valid email address';
  return null;
};

export const validatePhone = (phone = '') => {
  if (!phone.trim()) return 'Mobile number is required';
  const cleanPhone = phone.replace(/[\s-]/g, '');
  if (!/^\+?[0-9]{10,14}$/.test(cleanPhone)) {
    return 'Please enter a valid 10-14 digit mobile number';
  }
  return null;
};

export const validateUrl = (url = '', fieldName = 'URL', required = true) => {
  if (!url || !url.trim()) {
    if (required) return `${fieldName} is required`;
    return null;
  }
  if (!URL_REGEX.test(url.trim())) {
    return `${fieldName} must be a valid URL starting with http:// or https://`;
  }
  return null;
};

export const validateFile = (file) => {
  if (!file) return 'Please choose a file to upload';

  const ext = '.' + file.name.split('.').pop().toLowerCase();
  if (!RESUME_CONFIG.ALLOWED_EXTENSIONS.includes(ext)) {
    return `Only ${RESUME_CONFIG.ALLOWED_EXTENSIONS.join(', ')} files are allowed`;
  }

  if (file.type && !RESUME_CONFIG.ALLOWED_MIME_TYPES.includes(file.type)) {
    // Some browsers or OS might have slightly different docx mime-types, but check extension too
    const isDoc = ext === '.doc' || ext === '.docx' || ext === '.pdf';
    if (!isDoc) {
      return 'Invalid file type. Only PDF and Word documents are permitted';
    }
  }

  if (file.size > RESUME_CONFIG.MAX_SIZE_BYTES) {
    return `File size exceeds the ${RESUME_CONFIG.MAX_SIZE_LABEL} limit`;
  }

  return null;
};

export const validateImageFile = (file) => {
  if (!file) return 'Please choose an image file to upload';

  const ext = '.' + file.name.split('.').pop().toLowerCase();
  if (!PROFILE_PIC_CONFIG.ALLOWED_EXTENSIONS.includes(ext)) {
    return `Only ${PROFILE_PIC_CONFIG.ALLOWED_EXTENSIONS.join(', ')} images are allowed`;
  }

  if (file.type && !PROFILE_PIC_CONFIG.ALLOWED_MIME_TYPES.includes(file.type)) {
    return 'Invalid image type. Only JPG, PNG, and WEBP images are permitted';
  }

  if (file.size > PROFILE_PIC_CONFIG.MAX_SIZE_BYTES) {
    return `Image size exceeds the ${PROFILE_PIC_CONFIG.MAX_SIZE_LABEL} limit`;
  }

  return null;
};

export const validateYear = (year, fieldName = 'Passing Year') => {
  if (!year) return `${fieldName} is required`;
  const num = parseInt(year, 10);
  const currentYear = new Date().getFullYear();
  if (isNaN(num) || num < 1960 || num > currentYear + 6) {
    return `Please enter a valid 4-digit ${fieldName}`;
  }
  return null;
};
