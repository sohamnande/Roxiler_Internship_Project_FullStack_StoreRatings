// src/components/Forms/PasswordUpdateForm.jsx
import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';

const PasswordUpdateForm = ({ userId, userRole }) => {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { updatePassword, currentUser } = useAuth();

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const validatePassword = (password) => {
    const minLength = 6;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    if (password.length < minLength) {
      return 'Password must be at least 6 characters long';
    }
    if (!hasUpperCase || !hasLowerCase || !hasNumbers || !hasSpecialChar) {
      return 'Password must contain uppercase, lowercase, number, and special character';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setIsLoading(true);

    try {
      // Validation
      const passwordError = validatePassword(formData.newPassword);
      if (passwordError) {
        setMessage(passwordError);
        return;
      }

      if (formData.newPassword !== formData.confirmPassword) {
        setMessage('New passwords do not match');
        return;
      }

      if (formData.currentPassword === formData.newPassword) {
        setMessage('New password must be different from current password');
        return;
      }

      // Determine role - use prop first, fall back to currentUser
      const role = userRole || currentUser?.role;
      
      if (!role) {
        setMessage('Unable to determine user role. Please try logging in again.');
        return;
      }

      // Normalize role for API call
      const normalizedRole = role === 'store_owner' || role === 'storeowner' ? 'store_owner' : 'user';

      await updatePassword(normalizedRole, {
        oldPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      });

      setMessage('Password updated successfully!');
      setFormData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      console.error('Password update error:', error);
      setMessage(error.message || 'Failed to update password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Show user type in the header
  const userTypeDisplay = userRole === 'store_owner' ? 'Store Owner' : 'User';

  return (
    <div className="max-w-md mx-auto">
      <h2 className="text-xl font-semibold text-gray-800 mb-2">
        Update Password
      </h2>
      <p className="text-sm text-gray-600 mb-4">
        Account Type: {userTypeDisplay}
      </p>

      {message && (
        <div
          className={`p-3 rounded-md mb-4 ${
            message.includes('successfully')
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700">
            Current Password
          </label>
          <input
            type="password"
            name="currentPassword"
            id="currentPassword"
            required
            disabled={isLoading}
            value={formData.currentPassword}
            onChange={handleChange}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm disabled:bg-gray-100"
          />
        </div>

        <div>
          <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">
            New Password
          </label>
          <input
            type="password"
            name="newPassword"
            id="newPassword"
            required
            disabled={isLoading}
            value={formData.newPassword}
            onChange={handleChange}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm disabled:bg-gray-100"
          />
          <p className="mt-1 text-xs text-gray-500">
            Must contain uppercase, lowercase, number, and special character
          </p>
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
            Confirm New Password
          </label>
          <input
            type="password"
            name="confirmPassword"
            id="confirmPassword"
            required
            disabled={isLoading}
            value={formData.confirmPassword}
            onChange={handleChange}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm disabled:bg-gray-100"
          />
        </div>

        <div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium py-2 px-4 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PasswordUpdateForm;