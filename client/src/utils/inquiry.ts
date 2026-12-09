import { DIVISIONS, type DivisionId, type DivisionItem } from '../data/divisions';

export type InquiryDivision = DivisionId | 'group';

export interface InquiryFormValues {
  name: string;
  email: string;
  phone: string;
  division: InquiryDivision;
  message: string;
}

export type InquiryValidationErrors = Partial<Record<keyof InquiryFormValues, string>>;

export function getDivisionById(id: DivisionId): DivisionItem | undefined {
  return DIVISIONS.find((division) => division.id === id);
}

export function validateInquiryForm(values: InquiryFormValues): InquiryValidationErrors {
  const errors: InquiryValidationErrors = {};
  const trimmedName = values.name.trim();
  const trimmedEmail = values.email.trim();
  const trimmedMessage = values.message.trim();
  const phoneDigits = values.phone.replace(/\D/g, '');

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(trimmedEmail)) {
    errors.email = 'Please enter a valid work or personal email address.';
  }

  if (phoneDigits.length > 0 && (phoneDigits.length < 8 || phoneDigits.length > 15)) {
    errors.phone = 'Please enter a valid phone number, including country code.';
  }

  if (trimmedMessage.length < 10) {
    errors.message = 'Please share a brief note about your inquiry (at least 10 characters).';
  }

  return errors;
}

export function getDivisionLabel(division: InquiryDivision): string {
  if (division === 'group') {
    return 'Group Partnerships';
  }
  const match = getDivisionById(division);
  return match ? `${match.brandPrefix} ${match.title}` : 'Acticos Group';
}
