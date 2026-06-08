import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Menu, X } from 'lucide-react';

export const Navigation = () => {
  const { user, profile, signOut, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    setMobileMenuOpen(false);
    navigate('/');
  };

  return (
    <nav className="bg-[#221E1A] text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2">
            <img src="/2_2_elAleph_G_crear_rect_light_v1_xS150.png" alt="El Aleph" className="h-10 w-auto" />
          </Link>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          <div className={`hidden md:flex items-center gap-6`}>
            {user ? (
              <>
                <Link to="/my-bookings" className="hover:text-[#C8852A] transition">
                  My Bookings
                </Link>
                <Link to="/profile" className="hover:text-[#C8852A] transition">
                  {profile?.username || 'Profile'}
                </Link>
                {isAdmin && (
                  <Link to="/admin" className="text-[#C8852A] hover:text-white transition font-semibold">
                    Admin
                  </Link>
                )}
                <button
                  onClick={handleSignOut}
                  className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded transition"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:text-[#C8852A] transition">
                  Sign In
                </Link>
                <Link to="/register" className="bg-[#C8852A] hover:bg-[#a86a1f] px-4 py-2 rounded transition">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            {user ? (
              <>
                <Link
                  to="/my-bookings"
                  className="block px-4 py-2 hover:bg-gray-700 rounded transition"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  My Bookings
                </Link>
                <Link
                  to="/profile"
                  className="block px-4 py-2 hover:bg-gray-700 rounded transition"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {profile?.username || 'Profile'}
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="block px-4 py-2 bg-[#C8852A] hover:bg-[#a86a1f] rounded transition font-semibold"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Admin Panel
                  </Link>
                )}
                <button
                  onClick={handleSignOut}
                  className="w-full text-left px-4 py-2 bg-red-600 hover:bg-red-700 rounded transition"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="block px-4 py-2 hover:bg-gray-700 rounded transition"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="block px-4 py-2 bg-[#C8852A] hover:bg-[#a86a1f] rounded transition"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Register
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};
