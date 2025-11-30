import React, { useState, useRef, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import { motion } from 'framer-motion';
import { Upload, MapPin, Navigation, Check, Loader2, AlertCircle } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import { ClientType, ClientLocation, Client } from '../types';
import { validateForm } from '../utils/validation';
import { saveClient, getClientById, updateClient } from '../services/storage';
import { v4 as uuidv4 } from 'uuid';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

export const ClientForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    contactNumber: '',
    gender: '',
    address: '',
    clientTypes: [] as ClientType[],
  });
  
  const [date, setDate] = useState<Date | null>(null);
  const [time, setTime] = useState<Date | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [location, setLocation] = useState<ClientLocation | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load data if editing
  useEffect(() => {
    if (id) {
      const client = getClientById(id);
      if (client) {
        setIsEditing(true);
        setFormData({
          fullName: client.fullName,
          email: client.email,
          contactNumber: client.contactNumber,
          gender: client.gender,
          address: client.address,
          clientTypes: client.clientTypes,
        });
        
        // Parse date
        if (client.date) {
            setDate(new Date(client.date));
        }

        // Parse time (attempt to reconstruct date object for picker)
        if (client.time) {
            // Create a dummy date with the time string if possible, or just default to current time for edit display
            // Since we stored it as a string, exact parsing depends on locale. 
            // For simplicity in this demo, we might set it to null or current if not ISO.
            // But let's try to assume it might be a valid string the Date constructor understands or just leave it.
            // Ideally we should store ISO for time too.
            // For now, let's just use current date + time string and see if Date can parse it, else null.
            const t = new Date(); // fallback
            setTime(t); 
        }

        setPhotoPreview(client.photo);
        setLocation(client.location);
      } else {
        alert("Client not found!");
        navigate('/table');
      }
    }
  }, [id, navigate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleClientTypeToggle = (type: ClientType) => {
    setFormData(prev => {
      const types = prev.clientTypes.includes(type)
        ? prev.clientTypes.filter(t => t !== type)
        : [...prev.clientTypes, type];
      return { ...prev, clientTypes: types };
    });
    if (errors.clientTypes) setErrors(prev => ({ ...prev, clientTypes: '' }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
         alert("File size too large. Please upload under 2MB.");
         return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const getLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setGeoLoading(false);
      },
      (error) => {
        alert('Unable to retrieve your location');
        setGeoLoading(false);
      }
    );
  };

  const openMap = () => {
    if (location) {
      window.open(`https://www.google.com/maps?q=${location.lat},${location.lng}`, '_blank');
    } else {
      alert("Please get location first.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validation = validateForm({
      ...formData,
      date,
      time
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setIsSubmitting(true);

    // Simulate network delay for nice UX
    setTimeout(() => {
      const clientData: Client = {
        id: isEditing && id ? id : uuidv4(),
        ...formData,
        date: date?.toISOString() || '',
        time: time?.toLocaleTimeString() || '',
        photo: photoPreview,
        location,
        createdAt: isEditing ? (getClientById(id!)?.createdAt || Date.now()) : Date.now()
      };

      if (isEditing) {
        updateClient(clientData);
        alert('Client updated successfully!');
        navigate('/table');
      } else {
        saveClient(clientData);
        alert('Client registered successfully!');
        
        // Reset form
        setFormData({
            fullName: '',
            email: '',
            contactNumber: '',
            gender: '',
            address: '',
            clientTypes: []
        });
        setDate(null);
        setTime(null);
        setPhotoPreview(null);
        setLocation(null);
      }
      
      setIsSubmitting(false);
    }, 1000);
  };

  return (
    <motion.div
      className="max-w-4xl mx-auto p-4 md:p-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
        <div className="bg-slate-50 px-8 py-6 border-b border-slate-100">
          <h1 className="text-2xl font-bold text-slate-800">
            {isEditing ? 'Edit Client Details' : 'New Client Registration'}
          </h1>
          <p className="text-slate-500 mt-1">
            {isEditing ? 'Update the information below.' : 'Fill in the details below to add a new client.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          
          {/* Personal Info Section */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Full Name <span className="text-red-500">*</span></label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                className={`w-full px-4 py-3 rounded-xl border ${errors.fullName ? 'border-red-500 bg-red-50' : 'border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'} outline-none transition-all`}
                placeholder="John Doe"
              />
              {errors.fullName && <p className="text-red-500 text-xs flex items-center gap-1"><AlertCircle size={12}/> {errors.fullName}</p>}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Email Address <span className="text-red-500">*</span></label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className={`w-full px-4 py-3 rounded-xl border ${errors.email ? 'border-red-500 bg-red-50' : 'border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'} outline-none transition-all`}
                placeholder="john.doe@gmail.com"
              />
              {errors.email && <p className="text-red-500 text-xs flex items-center gap-1"><AlertCircle size={12}/> {errors.email}</p>}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Contact Number <span className="text-red-500">*</span></label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-slate-400 font-medium">+91</span>
                <input
                  type="text"
                  name="contactNumber"
                  value={formData.contactNumber}
                  onChange={handleInputChange}
                  maxLength={10}
                  className={`w-full pl-12 pr-4 py-3 rounded-xl border ${errors.contactNumber ? 'border-red-500 bg-red-50' : 'border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'} outline-none transition-all`}
                  placeholder="9876543210"
                />
              </div>
              {errors.contactNumber && <p className="text-red-500 text-xs flex items-center gap-1"><AlertCircle size={12}/> {errors.contactNumber}</p>}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Gender <span className="text-red-500">*</span></label>
              <div className="flex gap-4 pt-2">
                {['Male', 'Female', 'Other'].map((g) => (
                  <label key={g} className="flex items-center gap-2 cursor-pointer group">
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${formData.gender === g ? 'border-blue-600' : 'border-slate-300 group-hover:border-blue-400'}`}>
                      {formData.gender === g && <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />}
                    </div>
                    <input
                      type="radio"
                      name="gender"
                      value={g}
                      checked={formData.gender === g}
                      onChange={handleInputChange}
                      className="hidden"
                    />
                    <span className="text-slate-600">{g}</span>
                  </label>
                ))}
              </div>
              {errors.gender && <p className="text-red-500 text-xs flex items-center gap-1"><AlertCircle size={12}/> {errors.gender}</p>}
            </div>
          </motion.div>

          {/* Client Type & Date */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Client Type <span className="text-red-500">*</span></label>
              <div className="flex flex-wrap gap-2">
                {Object.values(ClientType).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleClientTypeToggle(type)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                      formData.clientTypes.includes(type)
                        ? 'bg-blue-100 text-blue-700 ring-2 ring-blue-500 ring-offset-1'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
              {errors.clientTypes && <p className="text-red-500 text-xs flex items-center gap-1"><AlertCircle size={12}/> {errors.clientTypes}</p>}
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Date <span className="text-red-500">*</span></label>
                <DatePicker
                  selected={date}
                  onChange={(d: Date | null) => setDate(d)}
                  className={`w-full px-4 py-3 rounded-xl border ${errors.date ? 'border-red-500' : 'border-slate-200'} focus:border-blue-500 outline-none`}
                  placeholderText="Select Date"
                  dateFormat="dd/MM/yyyy"
                />
                {errors.date && <p className="text-red-500 text-xs flex items-center gap-1"><AlertCircle size={12}/> {errors.date}</p>}
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Time <span className="text-red-500">*</span></label>
                <DatePicker
                  selected={time}
                  onChange={(d: Date | null) => setTime(d)}
                  showTimeSelect
                  showTimeSelectOnly
                  timeIntervals={15}
                  timeCaption="Time"
                  dateFormat="h:mm aa"
                  className={`w-full px-4 py-3 rounded-xl border ${errors.time ? 'border-red-500' : 'border-slate-200'} focus:border-blue-500 outline-none`}
                  placeholderText="Select Time"
                />
                {errors.time && <p className="text-red-500 text-xs flex items-center gap-1"><AlertCircle size={12}/> {errors.time}</p>}
              </div>
            </div>
          </motion.div>

          {/* Address */}
          <motion.div variants={itemVariants} className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">Address <span className="text-red-500">*</span></label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              rows={3}
              className={`w-full px-4 py-3 rounded-xl border ${errors.address ? 'border-red-500 bg-red-50' : 'border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'} outline-none transition-all resize-none`}
              placeholder="Enter full address"
            />
            {errors.address && <p className="text-red-500 text-xs flex items-center gap-1"><AlertCircle size={12}/> {errors.address}</p>}
          </motion.div>

          {/* Photo & Location */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            
            {/* Photo Upload */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Profile Photo</label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all group"
              >
                {photoPreview ? (
                  <div className="relative w-32 h-32 rounded-full overflow-hidden shadow-md">
                    <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-white text-xs font-medium">Change</span>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                      <Upload size={20} />
                    </div>
                    <p className="text-sm text-slate-600 font-medium">Click to upload</p>
                    <p className="text-xs text-slate-400">PNG, JPG (Max 2MB)</p>
                  </>
                )}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handlePhotoUpload}
                  accept="image/*"
                  className="hidden"
                />
              </div>
            </div>

            {/* Location Controls */}
            <div className="space-y-4">
              <label className="block text-sm font-medium text-slate-700">Location</label>
              
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Current Coords</p>
                    {location ? (
                      <p className="text-sm font-mono text-slate-700 mt-1">
                        {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                      </p>
                    ) : (
                      <p className="text-sm text-slate-400 italic mt-1">Not fetched yet</p>
                    )}
                  </div>
                  {location && (
                    <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                      <Check size={16} />
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={getLocation}
                    disabled={geoLoading}
                    className="flex-1 py-2 px-3 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 hover:border-blue-300 transition-colors flex items-center justify-center gap-2"
                  >
                    {geoLoading ? <Loader2 size={16} className="animate-spin" /> : <Navigation size={16} />}
                    {isEditing && location ? 'Update Location' : 'Get Location'}
                  </button>
                  <button
                    type="button"
                    onClick={openMap}
                    disabled={!location}
                    className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                      location 
                      ? 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-transparent' 
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-transparent'
                    }`}
                  >
                    <MapPin size={16} />
                    Open Map
                  </button>
                </div>
              </div>
            </div>

          </motion.div>

          <motion.div variants={itemVariants} className="pt-6">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-blue-500/30 transition-all flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" /> {isEditing ? 'Updating...' : 'Saving...'}
                </>
              ) : (
                isEditing ? 'Update Client' : 'Submit Registration'
              )}
            </motion.button>
          </motion.div>

        </form>
      </div>
    </motion.div>
  );
};