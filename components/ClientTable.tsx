import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getClients, deleteClient } from '../services/storage';
import { Client } from '../types';
import { Eye, Pencil, Trash2, Mail, Phone, Calendar, Tag, MapPin } from 'lucide-react';
import { Modal } from './ui/Modal';
import { useNavigate } from 'react-router-dom';

const tableVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const rowVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0 }
};

export const ClientTable: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const navigate = useNavigate();

  const refreshData = () => {
    setClients(getClients());
  };

  useEffect(() => {
    refreshData();
  }, []);

  const openMap = (lat: number, lng: number) => {
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete client "${name}"? This action cannot be undone.`)) {
      deleteClient(id);
      refreshData();
    }
  };

  const handleEdit = (id: string) => {
    navigate(`/form/${id}`);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8">
      <div className="mb-6 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Client Database</h1>
          <p className="text-slate-500">Manage and view registered clients</p>
        </div>
        <div className="text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
          Total: {clients.length}
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
        <div className="overflow-x-auto">
          <motion.table 
            className="w-full"
            variants={tableVariants}
            initial="hidden"
            animate="visible"
          >
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Client</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Registered</th>
                <th className="px-6 py-4 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {clients.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    No clients found. Add a new client via the form.
                  </td>
                </tr>
              ) : (
                clients.map((client) => (
                  <motion.tr 
                    key={client.id}
                    variants={rowVariants}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0">
                          {client.photo ? (
                            <img className="h-10 w-10 rounded-full object-cover" src={client.photo} alt="" />
                          ) : (
                            <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                              {client.fullName.charAt(0)}
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-slate-900">{client.fullName}</div>
                          <div className="text-xs text-slate-500">{client.gender}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-slate-900">{client.email}</div>
                      <div className="text-xs text-slate-500">+91 {client.contactNumber}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-wrap gap-1">
                        {client.clientTypes.slice(0, 2).map(t => (
                          <span key={t} className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                            {t}
                          </span>
                        ))}
                        {client.clientTypes.length > 2 && (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-slate-100 text-slate-800">
                            +{client.clientTypes.length - 2}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-slate-900">
                        {new Date(client.date).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-slate-500">{client.time}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => setSelectedClient(client)}
                          className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 p-2 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>
                        <button 
                          onClick={() => handleEdit(client.id)}
                          className="text-blue-600 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 p-2 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(client.id, client.fullName)}
                          className="text-red-600 hover:text-red-900 bg-red-50 hover:bg-red-100 p-2 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </motion.table>
        </div>
      </div>

      {/* Detail Modal */}
      <Modal 
        isOpen={!!selectedClient} 
        onClose={() => setSelectedClient(null)}
        title="Client Details"
      >
        {selectedClient && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
               {selectedClient.photo ? (
                  <img src={selectedClient.photo} alt="Profile" className="w-20 h-20 rounded-full object-cover border-4 border-slate-100" />
               ) : (
                  <div className="w-20 h-20 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-2xl font-bold">
                    {selectedClient.fullName.charAt(0)}
                  </div>
               )}
               <div>
                 <h3 className="text-xl font-bold text-slate-800">{selectedClient.fullName}</h3>
                 <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
                   {selectedClient.gender}
                 </span>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50">
                <Mail className="text-slate-400 mt-1" size={18} />
                <div>
                  <p className="text-xs text-slate-500 uppercase font-semibold">Email</p>
                  <p className="text-sm text-slate-800 break-all">{selectedClient.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50">
                <Phone className="text-slate-400 mt-1" size={18} />
                <div>
                  <p className="text-xs text-slate-500 uppercase font-semibold">Phone</p>
                  <p className="text-sm text-slate-800">+91 {selectedClient.contactNumber}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50">
                <Calendar className="text-slate-400 mt-1" size={18} />
                <div>
                  <p className="text-xs text-slate-500 uppercase font-semibold">Date & Time</p>
                  <p className="text-sm text-slate-800">
                    {new Date(selectedClient.date).toLocaleDateString()} at {selectedClient.time}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50">
                <Tag className="text-slate-400 mt-1" size={18} />
                <div>
                  <p className="text-xs text-slate-500 uppercase font-semibold">Client Type</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedClient.clientTypes.map(t => (
                      <span key={t} className="text-xs bg-white border border-slate-200 px-1.5 py-0.5 rounded">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <MapPin size={16} /> Address & Location
              </h4>
              <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-xl">
                {selectedClient.address}
              </p>
              
              {selectedClient.location && (
                 <div className="flex items-center justify-between bg-blue-50 p-3 rounded-xl border border-blue-100 mt-2">
                    <div>
                      <p className="text-xs text-blue-600 font-semibold uppercase">Coordinates</p>
                      <p className="text-sm text-blue-900 font-mono">
                        {selectedClient.location.lat.toFixed(6)}, {selectedClient.location.lng.toFixed(6)}
                      </p>
                    </div>
                    <button 
                      onClick={() => openMap(selectedClient.location!.lat, selectedClient.location!.lng)}
                      className="px-3 py-1.5 bg-white text-blue-600 text-xs font-bold rounded-lg shadow-sm hover:bg-blue-50 transition-colors"
                    >
                      Open Map
                    </button>
                 </div>
              )}
            </div>

          </div>
        )}
      </Modal>
    </div>
  );
};