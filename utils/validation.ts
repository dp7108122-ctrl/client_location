import { FormErrors, ClientType } from '../types';

const ALPHABET_REGEX = /^[A-Za-z\s]+$/;
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
const PHONE_REGEX = /^\d{10}$/;

export const validateForm = (
  values: {
    fullName: string;
    email: string;
    contactNumber: string;
    address: string;
    clientTypes: ClientType[];
    gender: string;
    date: Date | null;
    time: Date | null;
  }
): { isValid: boolean; errors: FormErrors } => {
  const errors: FormErrors = {};

  if (!values.fullName.trim()) {
    errors.fullName = 'Full name is required';
  } else if (!ALPHABET_REGEX.test(values.fullName)) {
    errors.fullName = 'Full name must contain only alphabets';
  }

  if (!values.email.trim()) {
    errors.email = 'Email is required';
  } else if (!EMAIL_REGEX.test(values.email)) {
    errors.email = 'Email must be a valid @gmail.com address';
  }

  if (!values.contactNumber.trim()) {
    errors.contactNumber = 'Contact number is required';
  } else if (!PHONE_REGEX.test(values.contactNumber)) {
    errors.contactNumber = 'Contact number must be exactly 10 digits';
  }

  if (!values.gender) {
    errors.gender = 'Gender selection is required';
  }

  if (values.clientTypes.length === 0) {
    errors.clientTypes = 'Select at least one client type';
  }

  if (!values.date) {
    errors.date = 'Date is required';
  }

  if (!values.time) {
    errors.time = 'Time is required';
  }

  if (!values.address.trim()) {
    errors.address = 'Address is required';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};
