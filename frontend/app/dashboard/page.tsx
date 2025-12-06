'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Link from 'next/link';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

interface Tenant {
  id: string;
  name: string;
  shopifyStoreUrl: string;
  isActive: boolean;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/auth/login');
      return;
    }

    setUser(JSON.parse(userData));
    fetchTenants(token);
  }, [router]);

  const fetchTenants = async (token: string) => {
    try {
      const response = await axios.get('http://localhost:5000/tenants', {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      // Handle both array and object with tenants property
      const tenantsList = Array.isArray(response.data) 
        ? response.data 
        : response.data.tenants || [];
      
      setTenants(tenantsList);
    } catch (err) {
      console.error('Fetch tenants error:', err);
      setError('Failed to load tenants');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Xeno FDE</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-700">
              Welcome, {user?.firstName} {user?.lastName}
            </span>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">My Stores</h2>
          <p className="text-gray-600">
            Manage your connected Shopify stores and view analytics
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {tenants.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <div className="mb-4">
              <div className="text-5xl mb-4">🏪</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                No stores connected yet
              </h3>
              <p className="text-gray-600 mb-6">
                Connect your first Shopify store to start viewing analytics
              </p>
              <Link
                href="/dashboard/connect-store"
                className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Connect Your Store
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tenants.map((tenant) => (
              <div
                key={tenant.id}
                className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">
                      {tenant.name}
                    </h3>
                    <p className="text-sm text-gray-600">{tenant.shopifyStoreUrl}</p>
                  </div>
                  <div
                    className={`px-3 py-1 rounded text-sm font-semibold ${
                      tenant.isActive
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {tenant.isActive ? 'Active' : 'Inactive'}
                  </div>
                </div>
                <Link
                  href={`/dashboard/analytics/${tenant.id}`}
                  className="block w-full text-center px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                >
                  View Analytics
                </Link>
              </div>
            ))}
          </div>
        )}

        {tenants.length > 0 && (
          <div className="mt-8 text-center">
            <Link
              href="/dashboard/connect-store"
              className="inline-block px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
            >
              + Connect Another Store
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
