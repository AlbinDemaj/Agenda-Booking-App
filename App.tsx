
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import BusinessDashboard from './components/BusinessDashboard';
import CustomerView from './components/CustomerView';
import { ViewState, Business, Booking, BusinessType } from './types';
import { MOCK_BUSINESSES, ICONS } from './constants';
import { generateBusinessDescription } from './services/geminiService';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('landing');
  const [userRole, setUserRole] = useState<'customer' | 'owner' | null>(null);
  const [myBusiness, setMyBusiness] = useState<Business | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);

  const [newBizName, setNewBizName] = useState('');
  const [newBizType, setNewBizType] = useState<BusinessType>('Barber');
  const [newBizDesc, setNewBizDesc] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Initial Load & Persistence
  useEffect(() => {
    const savedRole = localStorage.getItem('agenda_role') as 'customer' | 'owner' | null;
    const savedBookings = localStorage.getItem('agenda_bookings');
    
    if (savedBookings) setBookings(JSON.parse(savedBookings));

    if (savedRole === 'customer') {
      setUserRole('customer');
      setView('customer-browse');
    } else if (savedRole === 'owner') {
      setUserRole('owner');
      const savedBiz = localStorage.getItem('agenda_my_biz');
      if (savedBiz) {
        setMyBusiness(JSON.parse(savedBiz));
        setView('business-dashboard');
      } else {
        setView('business-setup');
      }
    }
  }, []);

  // Save Bookings to LocalStorage whenever they change
  useEffect(() => {
    localStorage.setItem('agenda_bookings', JSON.stringify(bookings));
  }, [bookings]);

  const handleSelectRole = (role: 'customer' | 'owner') => {
    setUserRole(role);
    localStorage.setItem('agenda_role', role);
    if (role === 'customer') {
      setView('customer-browse');
    } else {
      const savedBiz = localStorage.getItem('agenda_my_biz');
      if (savedBiz) {
        setMyBusiness(JSON.parse(savedBiz));
        setView('business-dashboard');
      } else {
        setView('business-setup');
      }
    }
  };

  const handleReset = () => {
    localStorage.clear();
    setUserRole(null);
    setMyBusiness(null);
    setBookings([]);
    setView('landing');
    window.location.reload();
  };

  const handleCreateBusiness = (e: React.FormEvent) => {
    e.preventDefault();
    const newBiz: Business = {
      id: 'biz-' + Math.random().toString(36).substr(2, 9),
      ownerId: 'current-user',
      name: newBizName,
      type: newBizType,
      description: newBizDesc,
      address: 'Main St 123, Downtown',
      imageUrl: `https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=800`,
      availableHours: { start: '09:00', end: '18:00' },
      rating: 5.0
    };
    setMyBusiness(newBiz);
    localStorage.setItem('agenda_my_biz', JSON.stringify(newBiz));
    setView('business-dashboard');
  };

  const handleGenerateDescription = async () => {
    if (!newBizName) return;
    setIsGenerating(true);
    const desc = await generateBusinessDescription(newBizName, newBizType);
    setNewBizDesc(desc);
    setIsGenerating(false);
  };

  const handleAddBooking = (bookingData: Omit<Booking, 'id' | 'status'>) => {
    const biz = MOCK_BUSINESSES.find(b => b.id === bookingData.businessId) || myBusiness;
    const newBooking: Booking = {
      ...bookingData,
      id: 'book-' + Math.random().toString(36).substr(2, 9),
      businessName: biz?.name || 'Service',
      status: 'pending'
    };
    setBookings(prev => [newBooking, ...prev]);
  };

  const updateBookingStatus = (id: string, status: 'confirmed' | 'cancelled') => {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
  };

  const renderContent = () => {
    if (view === 'landing') {
      return (
        <div className="max-w-4xl mx-auto text-center py-20 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <div className="space-y-6 mb-16">
            <h1 className="text-7xl font-black text-slate-900 tracking-tight leading-[1.1]">
              Manage time <br/> <span className="text-indigo-600">without the stress.</span>
            </h1>
            <p className="text-2xl text-slate-500 max-w-2xl mx-auto font-light">
              Agenda is the all-in-one platform for service providers and customers to connect, book, and thrive.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-10 max-w-3xl mx-auto">
            <button 
              onClick={() => handleSelectRole('owner')}
              className="group p-10 bg-white border border-slate-200 rounded-[3rem] text-left hover:border-indigo-600 hover:shadow-2xl transition-all"
            >
              <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mb-8 group-hover:bg-indigo-600 group-hover:text-white transition-colors shadow-sm">
                <ICONS.Store className="w-10 h-10" />
              </div>
              <h3 className="text-3xl font-bold text-slate-900 mb-3">For Businesses</h3>
              <p className="text-slate-500 leading-relaxed">Setup your shop in minutes and let our AI help you manage incoming requests.</p>
            </button>

            <button 
              onClick={() => handleSelectRole('customer')}
              className="group p-10 bg-white border border-slate-200 rounded-[3rem] text-left hover:border-indigo-600 hover:shadow-2xl transition-all"
            >
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-3xl flex items-center justify-center mb-8 group-hover:bg-emerald-600 group-hover:text-white transition-colors shadow-sm">
                <ICONS.Calendar className="w-10 h-10" />
              </div>
              <h3 className="text-3xl font-bold text-slate-900 mb-3">For Customers</h3>
              <p className="text-slate-500 leading-relaxed">Find verified local services and book your next appointment instantly.</p>
            </button>
          </div>
        </div>
      );
    }

    if (view === 'business-setup') {
      return (
        <div className="max-w-2xl mx-auto bg-white p-12 rounded-[3rem] shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-500">
          <h2 className="text-4xl font-black text-slate-900 mb-8 tracking-tight">Launch your store</h2>
          <form onSubmit={handleCreateBusiness} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Business Name</label>
                <input 
                  type="text" 
                  className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 outline-none transition-all"
                  placeholder="The Modern Gent"
                  value={newBizName}
                  onChange={(e) => setNewBizName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Service Category</label>
                <select 
                  className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 outline-none bg-white font-medium"
                  value={newBizType}
                  onChange={(e) => setNewBizType(e.target.value as BusinessType)}
                >
                  <option value="Barber">Barber Shop</option>
                  <option value="Restaurant">Restaurant</option>
                  <option value="Dentist">Dental Clinic</option>
                  <option value="Spa">Spa & Wellness</option>
                  <option value="Gym">Fitness Center</option>
                  <option value="Tutor">Private Tutor</option>
                  <option value="Venue">Event Venue</option>
                </select>
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Business Bio</label>
                <button 
                  type="button" 
                  onClick={handleGenerateDescription}
                  disabled={isGenerating || !newBizName}
                  className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-bold flex items-center gap-1.5 hover:bg-indigo-100 disabled:opacity-30 transition-all"
                >
                  <ICONS.Sparkles className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                  {isGenerating ? 'AI Thinking...' : 'AI Enhance Bio'}
                </button>
              </div>
              <textarea 
                className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 outline-none h-40 resize-none transition-all"
                placeholder="Tell your story..."
                value={newBizDesc}
                onChange={(e) => setNewBizDesc(e.target.value)}
                required
              />
            </div>
            <button 
              type="submit" 
              className="w-full py-5 bg-slate-900 text-white font-black text-lg rounded-3xl hover:bg-slate-800 shadow-xl active:scale-[0.98] transition-all"
            >
              Start My Agenda
            </button>
          </form>
        </div>
      );
    }

    if (view === 'business-dashboard' && myBusiness) {
      return (
        <BusinessDashboard 
          business={myBusiness} 
          bookings={bookings.filter(b => b.businessId === myBusiness.id || b.businessName === myBusiness.name)} 
          onUpdateBooking={updateBookingStatus} 
        />
      );
    }

    if (view === 'customer-browse' || view === 'customer-bookings') {
      return (
        <CustomerView 
          activeSubView={view}
          onSetView={setView}
          onBook={handleAddBooking} 
          myBookings={bookings}
        />
      );
    }

    return <div>View error.</div>;
  };

  return (
    <Layout activeView={view} onNavigate={setView} userRole={userRole} onReset={handleReset}>
      {renderContent()}
    </Layout>
  );
};

export default App;
