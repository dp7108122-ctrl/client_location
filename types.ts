export enum ClientType {
  Corporate = 'Corporate',
  Individual = 'Individual',
  Government = 'Government',
  NonProfit = 'Non-Profit'
}

export interface ClientLocation {
  lat: number;
  lng: number;
}

export interface Client {
  id: string;
  fullName: string;
  email: string;
  contactNumber: string;
  gender: 'Male' | 'Female' | 'Other';
  clientTypes: ClientType[];
  date: string; // ISO string
  time: string; // ISO string or time string
  address: string;
  photo: string | null; // Base64 string
  location: ClientLocation | null;
  createdAt: number;
}

export interface FormErrors {
  fullName?: string;
  email?: string;
  contactNumber?: string;
  address?: string;
  clientTypes?: string;
  gender?: string;
  date?: string;
  time?: string;
}
