// src/components/Common/StoreList.jsx
import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import RatingForm from './RatingForm';
import FilterSection from './FilterSection';
import { fetchStores, submitRating, updateRating } from '../../services/storeApi';
import { fetchAdminStores } from '../../services/adminStoreApi';

const StoreList = ({ showRating = false, searchable = false, forceAdmin = false }) => {
  const [stores, setStores] = useState([]);
  const [filteredStores, setFilteredStores] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { currentUser } = useAuth();

  const isAdmin = forceAdmin || currentUser?.role === 'system_admin' || currentUser?.role === 'admin';

  useEffect(() => {
    async function loadStores() {
      if (!currentUser) return;
      setLoading(true);
      setError(null);

      try {
        const apiFilters = {};
        if (filters.name) apiFilters.name = filters.name;
        if (filters.address) apiFilters.address = filters.address;

        const storesFromApi = isAdmin ? await fetchAdminStores(apiFilters) : await fetchStores(apiFilters);

        const mappedStores = storesFromApi.map((store) => ({
          id: store.id,
          name: store.name,
          address: store.address,
          email: store.email,
          averageRating: store.averageRating ? parseFloat(store.averageRating).toFixed(1) : '0.0',
          ownerName: store.owner ? store.owner.name : 'Unknown',
          // FIX: Use the actual rating ID instead of null
          userSubmittedRating: store.userSubmittedRating != null ? { 
            id: store.userRatingId || store.ratingId || store.rating?.id, // Use the actual rating ID from your API
            ratingValue: store.userSubmittedRating 
          } : null,
        }));

        setStores(mappedStores);
        setFilteredStores(mappedStores);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    loadStores();
  }, [filters, currentUser, isAdmin]);

  useEffect(() => {
    let result = stores;

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (store) => store.name.toLowerCase().includes(term) || store.address.toLowerCase().includes(term),
      );
    }

    if (filters.email) {
      result = result.filter((store) => store.email.toLowerCase().includes(filters.email.toLowerCase()));
    }

    setFilteredStores(result);
  }, [searchTerm, filters.email, stores]);

  const handleRatingSubmit = async (storeId, ratingValue) => {
    try {
      await submitRating(storeId, ratingValue);
      await reloadStores();
    } catch (error) {
      alert('Failed to submit rating: ' + error.message);
    }
  };

  const handleRatingUpdate = async (ratingId, ratingValue) => {
    if (!ratingId) {
      alert('Cannot update rating: rating ID not available.');
      return;
    }
    try {
      await updateRating(ratingId, ratingValue);
      await reloadStores();
    } catch (error) {
      alert('Failed to update rating: ' + error.message);
    }
  };

  const reloadStores = async () => {
    try {
      const refreshed = isAdmin ? await fetchAdminStores({}) : await fetchStores({});
      const mappedStores = refreshed.map((store) => ({
        id: store.id,
        name: store.name,
        address: store.address,
        email: store.email,
        averageRating: store.averageRating ? parseFloat(store.averageRating).toFixed(1) : '0.0',
        ownerName: store.owner ? store.owner.name : 'Unknown',
        // FIX: Use the actual rating ID instead of null
        userSubmittedRating: store.userSubmittedRating != null ? { 
          id: store.userRatingId || store.ratingId || store.rating?.id, // Use the actual rating ID from your API
          ratingValue: store.userSubmittedRating 
        } : null,
      }));
      setStores(mappedStores);
      setFilteredStores(mappedStores);
    } catch (error) {
      setError(error.message);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        <span className="ml-3 text-gray-600">Loading stores...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Error loading stores</h3>
            <p className="mt-1 text-sm text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {searchable && (
        <div className="mb-6">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search stores by name or address"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>
      )}

      {showRating && (
        <FilterSection filters={filters} setFilters={setFilters} filterOptions={['name', 'email', 'address']} />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredStores.map((store) => (
          <div key={store.id} className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200">
            <div className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-semibold text-gray-800">{store.name}</h3>
                  <p className="text-gray-600 mt-1">{store.address}</p>
                  <p className="text-sm text-gray-500 mt-1">Email: {store.email}</p>
                  {showRating && <p className="text-sm text-gray-500 mt-1">Owner: {store.ownerName}</p>}
                </div>
                {showRating && (
                  <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                    {store.averageRating}/5
                  </div>
                )}
              </div>

              {showRating && currentUser?.role === 'normal_user' && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-gray-700">
                    Your Rating: <span className="font-semibold">{store.userSubmittedRating?.ratingValue ?? 'Not rated yet'}/5</span>
                  </p>
                  <div className="mt-3">
                    <RatingForm
                      storeId={store.id}
                      initialRating={store.userSubmittedRating?.ratingValue}
                      onSubmit={handleRatingSubmit}
                      onUpdate={store.userSubmittedRating?.id ? (val) => handleRatingUpdate(store.userSubmittedRating.id, val) : undefined}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredStores.length === 0 && (
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900">No stores found</h3>
          <p className="text-gray-500">Try adjusting your search or filter to find what you're looking for.</p>
        </div>
      )}
    </div>
  );
};

export default StoreList;