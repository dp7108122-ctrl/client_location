import { Client } from '../types';

const STORAGE_KEY = 'clientflow_data_v1';

export const saveClient = (client: Client): void => {
  try {
    const existingData = getClients();
    const newData = [client, ...existingData];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
  } catch (error) {
    console.error("Failed to save client to localStorage", error);
    alert("Storage limit reached or error saving data.");
  }
};

export const getClients = (): Client[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Failed to retrieve clients", error);
    return [];
  }
};

export const clearClients = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};
