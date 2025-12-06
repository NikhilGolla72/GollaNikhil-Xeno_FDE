'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Link from 'next/link';

export default function ConnectStorePage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    shopifyStoreUrl: '',
    shopifyAccessToken: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    console.log('Form data:', formData); // Debug log

    try {
      const token = localStorage.getItem('token');
      console.log('Token:', token); // Debug log
      
      if (!token) {
        setError('Not authenticated. Please login first.');
        router.push('/auth/login');
        return;
      }

      // Validate form
      if (!formData.name || !formData.shopifyStoreUrl || !formData.shopifyAccessToken) {
        setError('Please fill in all required fields');
        setLoading(false);
        return;
      }

      console.log('Sending request to:', 'http://localhost:5000/tenants'); // Debug log

      const response = await axios.post('http://localhost:5000/tenants', formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
      });

      console.log('Response:', response.data); // Debug log

      setSuccess(true);
      setTimeout(() => {
        router.push('/dashboard');
      }, 2000);
    } catch (err: any) {
      console.error('Error details:', err); // Debug log
      const errorMsg = err.response?.data?.error || err.message || 'Failed to connect store. Please try again.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <Link href="/dashboard" className="text-blue-600 hover:text-blue-700">
            ← Back to Dashboard
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Connect Shopify Store</h1>
          <p className="text-gray-600 mb-8">
            Add your Shopify store to start tracking analytics
          </p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-6">
              ✅ Store connected successfully! Redirecting...
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Store Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="My Awesome Store"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <p className="text-sm text-gray-500 mt-1">
                A friendly name to identify this store in your dashboard
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Shopify Store URL
              </label>
              <input
                type="text"
                name="shopifyStoreUrl"
                value={formData.shopifyStoreUrl}
                onChange={handleChange}
                placeholder="https://my-store.myshopify.com"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <p className="text-sm text-gray-500 mt-1">
                Your Shopify store URL (e.g., https://yourstore.myshopify.com)
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Access Token
              </label>
              <input
                type="password"
                name="shopifyAccessToken"
                value={formData.shopifyAccessToken}
                onChange={handleChange}
                placeholder="shpat_..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <p className="text-sm text-gray-500 mt-1">
                Your Shopify API access token (kept secure)
              </p>
              
              <details className="mt-4 p-3 bg-green-50 rounded border border-green-200">
                <summary className="cursor-pointer font-semibold text-green-900 mb-2">
                  ✅ For Local Testing - Use This Token
                </summary>
                <div className="text-sm text-green-800 space-y-2 mt-2">
                  <p className="font-mono bg-white p-2 rounded border border-green-300">
                    shpat_test_local_development_12345
                  </p>
                  <p>Just copy-paste the token above for testing!</p>
                </div>
              </details>

              <details className="mt-3 p-3 bg-blue-50 rounded border border-blue-200">
                <summary className="cursor-pointer font-semibold text-blue-900 mb-2">
                  How to get REAL Access Token?
                </summary>
                <ol className="list-decimal list-inside text-sm text-blue-800 space-y-1 mt-2">
                  <li>Go to your Shopify Admin Dashboard</li>
                  <li>Navigate to Apps → App and integrations</li>
                  <li>Click on Develop apps at the top right</li>
                  <li>Create a new app or select existing one</li>
                  <li>Go to Configuration tab</li>
                  <li>Under Admin API access scopes, select required scopes</li>
                  <li>Click Save and install the app</li>
                  <li>Copy the access token from the API credentials tab</li>
                </ol>
              </details>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? 'Connecting...' : 'Connect Store'}
            </button>
          </form>

          <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded">
            <p className="text-sm text-yellow-800">
              <strong>Note:</strong> For testing purposes, you can use a demo Shopify store URL and a test token. The system will validate the connection and store the credentials securely.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
