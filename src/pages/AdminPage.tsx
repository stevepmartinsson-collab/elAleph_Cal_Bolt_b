import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Navigate, useNavigate } from 'react-router-dom';
import { BookingsManagement } from '../components/admin/BookingsManagement';
import { PricingManagement } from '../components/admin/PricingManagement';
import { BlockedDatesManagement } from '../components/admin/BlockedDatesManagement';
import { MinimumStayRules } from '../components/admin/MinimumStayRules';
import { UsersManagement } from '../components/admin/UsersManagement';
import { X } from 'lucide-react';

type AdminTab = 'bookings' | 'pricing' | 'blocked' | 'minimum-stay' | 'users';

export const AdminPage = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AdminTab>('bookings');

  if (!isAdmin) {
    return <Navigate to="/" />;
  }

  return (
    <div className="min-h-screen bg-[#F9F7F4]">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-[#221E1A]">Admin Panel</h1>
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-lg shadow-sm transition"
          >
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-6 mb-8">
          <nav className="md:w-56 flex md:flex-col gap-2 overflow-x-auto md:overflow-x-visible">
            {[
              { id: 'bookings' as AdminTab, label: 'Bookings' },
              { id: 'pricing' as AdminTab, label: 'Pricing' },
              { id: 'blocked' as AdminTab, label: 'Blocked Dates' },
              { id: 'minimum-stay' as AdminTab, label: 'Minimum Stay Rules' },
              { id: 'users' as AdminTab, label: 'Users' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg font-medium transition whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-[#663D22] text-white'
                    : 'bg-white text-[#221E1A] hover:bg-gray-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="flex-1">
            {activeTab === 'bookings' && <BookingsManagement />}
            {activeTab === 'pricing' && <PricingManagement />}
            {activeTab === 'blocked' && <BlockedDatesManagement />}
            {activeTab === 'minimum-stay' && <MinimumStayRules />}
            {activeTab === 'users' && <UsersManagement />}
          </div>
        </div>
      </div>
    </div>
  );
};
