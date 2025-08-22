import { useState, useEffect } from 'react';

const AddStoreForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    ownerId: ''
  });
  const [owners, setOwners] = useState([]);
  const [message, setMessage] = useState('');
  const [loadingOwners, setLoadingOwners] = useState(true);

  // Fetch store owners on mount
  useEffect(() => {
    async function fetchOwners() {
      try {
        setLoadingOwners(true);
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:3000/api/admin/users?role=store_owner', {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          }
        });
        if (!response.ok) throw new Error('Failed to fetch store owners');
        const data = await response.json();
        setOwners(data);
      } catch (error) {
        setMessage('Error loading store owners: ' + error.message);
      } finally {
        setLoadingOwners(false);
      }
    }

    fetchOwners();
  }, []);

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!formData.ownerId) {
      setMessage('Please select a store owner.');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/api/admin/stores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add store');
      }

      setMessage('Store added successfully!');
      setFormData({
        name: '',
        email: '',
        address: '',
        ownerId: ''
      });
    } catch (error) {
      setMessage('Error adding store: ' + error.message);
    }

    setTimeout(() => setMessage(''), 4000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-8">
            <h2 className="text-2xl font-bold text-white text-center">Add New Store</h2>
            <p className="text-blue-100 text-center mt-2">Create a new store in your system</p>
          </div>

          <div className="px-6 py-8">
            {message && (
              <div
                className={`p-4 rounded-xl mb-6 transition-all duration-300 ${
                  message.includes('successfully')
                    ? 'bg-green-50 text-green-700 border border-green-200 shadow-sm'
                    : 'bg-red-50 text-red-700 border border-red-200 shadow-sm'
                }`}
              >
                {message}
              </div>
            )}

            <form className="space-y-6" onSubmit={handleSubmit}>
              {/* Store Name */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  Store Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-gray-50 hover:bg-white"
                  placeholder="Enter store name"
                />
              </div>

              {/* Store Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Store Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-gray-50 hover:bg-white"
                  placeholder="store@example.com"
                />
              </div>

              {/* Store Address */}
              <div>
                <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                  Store Address
                </label>
                <textarea
                  id="address"
                  name="address"
                  rows={3}
                  required
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-gray-50 hover:bg-white resize-none"
                  placeholder="Enter complete store address"
                />
              </div>

              {/* Store Owner Select */}
              <div>
                <label htmlFor="ownerId" className="block text-sm font-medium text-gray-700">
                  Store Owner
                </label>
                {loadingOwners ? (
                  <div className="flex items-center justify-center py-3 px-4 border border-gray-300 rounded-xl bg-gray-50">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500 mr-3"></div>
                    <span className="text-gray-600">Loading owners...</span>
                  </div>
                ) : (
                  <select
                    id="ownerId"
                    name="ownerId"
                    required
                    value={formData.ownerId}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-gray-50 hover:bg-white appearance-none cursor-pointer"
                    style={{
                      backgroundImage:
                        "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e\")",
                      backgroundPosition: 'right 0.5rem center',
                      backgroundRepeat: 'no-repeat',
                      backgroundSize: '1.5em 1.5em',
                    }}
                  >
                    <option value="">-- Select Owner --</option>
                    {owners.map((owner) => (
                      <option key={owner.id} value={owner.id}>
                        {owner.name} ({owner.email})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Submit Button */}
              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-4 rounded-xl font-medium hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transform transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl"
                >
                  Add Store
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddStoreForm;
