import { Client } from '../types';

const STORAGE_KEY = 'clientflow_data_v1';

export const getClients = (): Client[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Failed to retrieve clients", error);
    return [];
  }
};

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

export const updateClient = (updatedClient: Client): void => {
  try {
    const existingData = getClients();
    const index = existingData.findIndex(c => c.id === updatedClient.id);
    
    if (index !== -1) {
      existingData[index] = updatedClient;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existingData));
    }
  } catch (error) {
    console.error("Failed to update client", error);
    alert("Error updating client data.");
  }
};

export const deleteClient = (id: string): void => {
  try {
    const existingData = getClients();
    const newData = existingData.filter(c => c.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
  } catch (error) {
    console.error("Failed to delete client", error);
    alert("Error deleting client data.");
  }
};

export const getClientById = (id: string): Client | undefined => {
  const clients = getClients();
  return clients.find(c => c.id === id);
};

export const clearClients = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};