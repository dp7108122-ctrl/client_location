import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ClientForm } from './components/ClientForm';
import { ClientTable } from './components/ClientTable';

// Simple placeholder components for Home/Settings
const Dashboard = () => (
  <div className="p-8 text-center max-w-2xl mx-auto">
    <h1 className="text-4xl font-bold text-slate-800 mb-4">Welcome to ClientFlow</h1>
    <p className="text-slate-500 mb-8">Efficiently manage your client relationships with our modern tools.</p>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
       <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
         <h3 className="text-lg font-bold text-slate-700 mb-2">Quick Action</h3>
         <a href="#/form" className="text-blue-600 font-medium hover:underline">Add New Client &rarr;</a>
       </div>
       <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
         <h3 className="text-lg font-bold text-slate-700 mb-2">Database</h3>
         <a href="#/table" className="text-blue-600 font-medium hover:underline">View All Clients &rarr;</a>
       </div>
    </div>
  </div>
);

const Settings = () => (
  <div className="p-8 text-center text-slate-500">
    <h1 className="text-2xl font-bold text-slate-800 mb-2">Settings</h1>
    <p>Application preferences and configurations would go here.</p>
  </div>
);

const App: React.FC = () => {
  // Responsive sidebar state
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 768);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <HashRouter>
      <div className="flex h-screen bg-slate-50 overflow-hidden">
        <Sidebar 
          isOpen={isSidebarOpen} 
          onClose={() => setIsSidebarOpen(false)} 
        />
        
        <div className={`flex-1 flex flex-col h-full transition-all duration-300 ${isSidebarOpen && window.innerWidth >= 768 ? 'ml-64' : 'ml-0'}`}>
          <Header onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
          
          <main className="flex-1 overflow-y-auto overflow-x-hidden">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/form" element={<ClientForm />} />
              <Route path="/form/:id" element={<ClientForm />} />
              <Route path="/table" element={<ClientTable />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </HashRouter>
  );
};

export default App;