import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-white mb-6">
            Xeno FDE Platform
          </h1>
          <p className="text-xl text-blue-100 mb-8">
            Multi-tenant Shopify Data Ingestion & Analytics Service
          </p>
          <p className="text-lg text-blue-50 mb-12 max-w-2xl mx-auto">
            Connect your Shopify stores, ingest customer and order data, and gain actionable insights through our powerful analytics dashboard.
          </p>
          
          <div className="flex gap-4 justify-center">
            <Link
              href="/auth/login"
              className="px-8 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition"
            >
              Login
            </Link>
            <Link
              href="/auth/register"
              className="px-8 py-3 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-400 transition border-2 border-white"
            >
              Register
            </Link>
          </div>
        </div>

        <div className="mt-20 grid md:grid-cols-3 gap-8">
          <div className="bg-white rounded-lg p-6 shadow-lg">
            <h3 className="text-xl font-bold text-gray-800 mb-2">🔌 Easy Integration</h3>
            <p className="text-gray-600">Connect your Shopify stores with a single click and start ingesting data immediately.</p>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-lg">
            <h3 className="text-xl font-bold text-gray-800 mb-2">📊 Rich Analytics</h3>
            <p className="text-gray-600">Track revenue, customer growth, order trends, and more with beautiful, interactive charts.</p>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-lg">
            <h3 className="text-xl font-bold text-gray-800 mb-2">🏢 Multi-Tenant</h3>
            <p className="text-gray-600">Manage multiple stores from a single dashboard with complete data isolation.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
