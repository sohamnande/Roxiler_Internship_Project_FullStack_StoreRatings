// src/components/StoreOwner/StoreOwnerDashboard.jsx
import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import PasswordUpdateForm from '../Forms/PasswordUpdateForm';

const StoreOwnerDashboard = () => {
  const [activeTab, setActiveTab] = useState('ratings');
  const [userStores, setUserStores] = useState([]);
  const [selectedStoreId, setSelectedStoreId] = useState(null);
  const [storeData, setStoreData] = useState({ ratings: [], averageRating: 0, storeName: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { currentUser } = useAuth();

  useEffect(() => {
    async function fetchUserStores() {
      if (!currentUser) return;
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('token');
        const storesRes = await fetch('http://localhost:3000/api/store-owner/my-stores', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!storesRes.ok) throw new Error('Failed to fetch your stores');
        const stores = await storesRes.json();

        setUserStores(stores);
        if (stores.length > 0) {
          setSelectedStoreId(stores[0].id);
        } else {
          setStoreData({ ratings: [], averageRating: 0, storeName: '' });
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchUserStores();
  }, [currentUser]);

  useEffect(() => {
    async function fetchRatingsForStore() {
      if (!selectedStoreId) return;
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('token');
        const ratingsRes = await fetch(`http://localhost:3000/api/store-owner/stores/${selectedStoreId}/ratings`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!ratingsRes.ok) throw new Error('Failed to fetch ratings');
        const ratings = await ratingsRes.json();

        const ratingsWithUsers = ratings.map(rating => ({
          id: rating.id,
          rating: rating.ratingValue,
          timestamp: rating.createdAt,
          userName: rating.User ? rating.User.name : 'Unknown User',
        }));

        const avgRating =
          ratings.length > 0
            ? (ratings.reduce((sum, r) => sum + r.ratingValue, 0) / ratings.length).toFixed(1)
            : 0;

        const store = userStores.find(s => s.id === selectedStoreId);
        setStoreData({
          ratings: ratingsWithUsers,
          averageRating: avgRating,
          storeName: store ? store.name : 'Your Store',
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchRatingsForStore();
  }, [selectedStoreId, userStores]);

  const tabs = [
    { id: 'ratings', name: 'Ratings' },
    { id: 'password', name: 'Update Password' },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        <span className="ml-3 text-gray-600">Loading your store data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4 max-w-md mx-auto mt-8">
        <p className="text-red-700 font-semibold">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Store Owner Dashboard</h1>

      <div className="flex overflow-x-auto mb-6 border-b border-gray-200">
        {tabs.map(tab => (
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
        {activeTab === 'ratings' && (
          <>
            {userStores.length > 1 && (
              <div className="mb-6">
                <label htmlFor="storeSelect" className="block mb-2 font-medium text-gray-700">
                  Select Store:
                </label>
                <select
                  id="storeSelect"
                  value={selectedStoreId || ''}
                  onChange={e => setSelectedStoreId(parseInt(e.target.value))}
                  className="w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                >
                  {userStores.map(store => (
                    <option key={store.id} value={store.id}>
                      {store.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <h2 className="text-xl font-semibold text-blue-800">{storeData.storeName || 'Your Store'}</h2>
              <p className="text-3xl font-bold text-blue-600 mt-2">Average Rating: {storeData.averageRating}/5</p>
            </div>

            <h3 className="text-lg font-medium text-gray-700 mb-4">User Ratings</h3>

            {storeData.ratings.length > 0 ? (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {storeData.ratings.map(rating => (
                  <div key={rating.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{rating.userName}</span>
                      <span className="text-yellow-500 font-bold">{rating.rating}/5</span>
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                      Rated on {new Date(rating.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 italic">No ratings yet for your selected store.</p>
            )}
          </>
        )}

        {activeTab === 'password' && <PasswordUpdateForm userId={currentUser.id} />}
      </div>
    </div>
  );
};

export default StoreOwnerDashboard;
