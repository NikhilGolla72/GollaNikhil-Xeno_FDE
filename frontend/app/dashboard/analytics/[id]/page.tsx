'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import axios from 'axios';
import Link from 'next/link';

interface Analytics {
  totalCustomers?: number;
  totalOrders?: number;
  totalRevenue?: number;
  averageOrderValue?: number;
  returningCustomers?: number;
  newCustomers?: number;
}

export default function AnalyticsPage() {
  const router = useRouter();
  const params = useParams();
  const tenantId = params.id as string;

  const [analytics, setAnalytics] = useState<Analytics>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [syncStatus, setSyncStatus] = useState('idle');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/auth/login');
      return;
    }

    fetchAnalytics(token);
  }, [router, tenantId]);

  const fetchAnalytics = async (token: string) => {
    try {
      const response = await axios.get(
        `http://localhost:5000/analytics/summary?tenantId=${tenantId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAnalytics(response.data);
    } catch (err) {
      setError('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    setSyncStatus('syncing');
    try {
      await axios.post(
        `http://localhost:5000/sync/trigger/${tenantId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSyncStatus('success');
      setTimeout(() => {
        setSyncStatus('idle');
        fetchAnalytics(token);
      }, 2000);
    } catch (err) {
      setSyncStatus('error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading analytics...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/dashboard" className="text-blue-600 hover:text-blue-700">
            ← Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-gray-800">Store Analytics</h1>
          <button
            onClick={handleSync}
            disabled={syncStatus === 'syncing'}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition disabled:opacity-50"
          >
            {syncStatus === 'syncing' ? 'Syncing...' : 'Sync Now'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {syncStatus === 'success' && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-6">
            ✅ Data synced successfully!
          </div>
        )}

        {syncStatus === 'error' && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
            ❌ Sync failed. Please try again.
          </div>
        )}

        {/* Metrics Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <MetricCard
            title="Total Customers"
            value={analytics.totalCustomers || 0}
            icon="👥"
          />
          <MetricCard
            title="Total Orders"
            value={analytics.totalOrders || 0}
            icon="📦"
          />
          <MetricCard
            title="Total Revenue"
            value={`$${(analytics.totalRevenue || 0).toFixed(2)}`}
            icon="💰"
          />
          <MetricCard
            title="Avg Order Value"
            value={`$${(analytics.averageOrderValue || 0).toFixed(2)}`}
            icon="📊"
          />
          <MetricCard
            title="Returning Customers"
            value={analytics.returningCustomers || 0}
            icon="🔄"
          />
          <MetricCard
            title="New Customers"
            value={analytics.newCustomers || 0}
            icon="✨"
          />
        </div>

        {/* Demo Data Note */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <p className="text-sm text-blue-800">
            <strong>Note:</strong> This dashboard displays data from your connected Shopify store.
            Click "Sync Now" to fetch the latest data from your store.
          </p>
        </div>
      </main>
    </div>
  );
}

function MetricCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string | number;
  icon: string;
}) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium">{title}</p>
          <p className="text-3xl font-bold text-gray-800 mt-2">{value}</p>
        </div>
        <div className="text-4xl">{icon}</div>
      </div>
    </div>
  );
}
