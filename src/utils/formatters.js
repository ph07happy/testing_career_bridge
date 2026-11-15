/**
 * Date and data formatters for Career Bridge
 */

export const formatDate = (dateInput) => {
  if (!dateInput) return 'N/A';
  try {
    let date;
    if (typeof dateInput === 'string' || typeof dateInput === 'number') {
      date = new Date(dateInput);
    } else if (dateInput.toDate && typeof dateInput.toDate === 'function') {
      date = dateInput.toDate();
    } else {
      date = new Date(dateInput);
    }

    if (isNaN(date.getTime())) return 'Invalid Date';

    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }).format(date);
  } catch {
    return 'N/A';
  }
};

export const formatDateTime = (dateInput) => {
  if (!dateInput) return 'N/A';
  try {
    let date;
    if (typeof dateInput === 'string' || typeof dateInput === 'number') {
      date = new Date(dateInput);
    } else if (dateInput.toDate && typeof dateInput.toDate === 'function') {
      date = dateInput.toDate();
    } else {
      date = new Date(dateInput);
    }

    if (isNaN(date.getTime())) return 'Invalid Date';

    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  } catch {
    return 'N/A';
  }
};

export const isDeadlineExpired = (deadline) => {
  if (!deadline) return false;
  try {
    const deadlineDate = new Date(deadline);
    // End of that day
    deadlineDate.setHours(23, 59, 59, 999);
    return Date.now() > deadlineDate.getTime();
  } catch {
    return false;
  }
};

export const isPostedWithinHours = (timestamp, hours = 8) => {
  if (!timestamp) return false;
  try {
    let date;
    if (typeof timestamp === 'string' || typeof timestamp === 'number') {
      date = new Date(timestamp);
    } else if (timestamp.toDate && typeof timestamp.toDate === 'function') {
      date = timestamp.toDate();
    } else {
      date = new Date(timestamp);
    }

    const diffMs = Date.now() - date.getTime();
    const thresholdMs = hours * 60 * 60 * 1000;
    return diffMs >= 0 && diffMs <= thresholdMs;
  } catch {
    return false;
  }
};

export const truncateText = (text, maxLength = 120) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
};
