import { useState } from 'react';

const FilterSection = ({ filters, setFilters, filterOptions }) => {
  const [localFilters, setLocalFilters] = useState(filters);

  const handleFilterChange = (key, value) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    setFilters(newFilters);
  };

  const clearFilters = () => {
    const emptyFilters = {};
    filterOptions.forEach(option => {
      emptyFilters[option] = '';
    });
    setLocalFilters(emptyFilters);
    setFilters(emptyFilters);
  };

  return (
    <div className="bg-gray-50 p-4 rounded-lg mb-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium text-gray-700">Filters</h3>
        <button 
          onClick={clearFilters}
          className="text-sm text-indigo-600 hover:text-indigo-800"
        >
          Clear All
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {filterOptions.map(option => (
          <div key={option}>
            <label className="block text-sm font-medium text-gray-700 capitalize mb-1">
              {option}
            </label>
            <input
              type="text"
              value={localFilters[option] || ''}
              onChange={(e) => handleFilterChange(option, e.target.value)}
              placeholder={`Filter by ${option}`}
              className="input-field"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default FilterSection;