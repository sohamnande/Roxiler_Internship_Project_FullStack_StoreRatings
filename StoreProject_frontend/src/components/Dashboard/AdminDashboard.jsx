// src/components/Admin/AdminDashboard.jsx
import { useState, useEffect } from 'react';
import AddUserForm from '../Forms/AddUserForm';
import AddStoreForm from '../Forms/AddStoreForm';
import UserList from '../Common/UserList';
import StoreList from '../Common/StoreList';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStores: 0,
    totalRatings: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);
  const [errorStats, setErrorStats] = useState('');

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoadingStats(true);
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:3000/api/admin/dashboard', {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Failed to fetch dashboard stats');
        }

        const data = await response.json();
        setStats({
          totalUsers: data.totalUsers,
          totalStores: data.totalStores,
          totalRatings: data.totalRatings,
        });
        setErrorStats('');
      } catch (error) {
        setErrorStats(error.message);
      } finally {
        setLoadingStats(false);
      }
    }

    fetchStats();
  }, []);

  const tabs = [
    { id: 'dashboard', name: 'Dashboard' },
    { id: 'addUser', name: 'Add User' },
    { id: 'addStore', name: 'Add Store' },
    { id: 'viewUsers', name: 'View Users' },
    { id: 'viewStores', name: 'View Stores' },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Admin Dashboard</h1>

      <div className="flex overflow-x-auto mb-6 border-b border-gray-200">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`px-4 py-2 font-medium text-sm focus:outline-none ${
              activeTab === tab.id ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.name}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        {activeTab === 'dashboard' && (
          <>
            {loadingStats && <p className="text-center text-gray-600">Loading stats...</p>}
            {errorStats && <p className="text-center text-red-600">{errorStats}</p>}
            {!loadingStats && !errorStats && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-indigo-50 p-6 rounded-lg text-center">
                  <h3 className="text-lg font-medium text-indigo-800">Total Users</h3>
                  <p className="text-4xl font-bold text-indigo-600 mt-2">{stats.totalUsers}</p>
                </div>
                <div className="bg-green-50 p-6 rounded-lg text-center">
                  <h3 className="text-lg font-medium text-green-800">Total Stores</h3>
                  <p className="text-4xl font-bold text-green-600 mt-2">{stats.totalStores}</p>
                </div>
                <div className="bg-purple-50 p-6 rounded-lg text-center">
                  <h3 className="text-lg font-medium text-purple-800">Total Ratings</h3>
                  <p className="text-4xl font-bold text-purple-600 mt-2">{stats.totalRatings}</p>
                </div>
              </div>
            )}
          </>
        )}

        {activeTab === 'addUser' && <AddUserForm />}
        {activeTab === 'addStore' && <AddStoreForm />}
        {activeTab === 'viewUsers' && <UserList />}
        {activeTab === 'viewStores' && <StoreList showRating={true} forceAdmin={true} searchable={true} />}
      </div>
    </div>
  );
};

export default AdminDashboard;
