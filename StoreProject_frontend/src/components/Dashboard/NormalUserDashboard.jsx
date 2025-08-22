import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import PasswordUpdateForm from '../Forms/PasswordUpdateForm';
import StoreList from '../Common/StoreList';

const NormalUserDashboard = () => {
  const [activeTab, setActiveTab] = useState('stores');
  const { currentUser } = useAuth();

  const tabs = [
    { id: 'stores', name: 'Stores' },
    { id: 'password', name: 'Update Password' }
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">User Dashboard</h1>

      <div className="flex overflow-x-auto mb-6 border-b border-gray-200">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`px-4 py-2 font-medium text-sm focus:outline-none ${
              activeTab === tab.id
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.name}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        {activeTab === 'stores' && <StoreList searchable={true} showRating={true} />}
        {activeTab === 'password' && <PasswordUpdateForm userId={currentUser.id} />}
      </div>
    </div>
  );
};

export default NormalUserDashboard;
