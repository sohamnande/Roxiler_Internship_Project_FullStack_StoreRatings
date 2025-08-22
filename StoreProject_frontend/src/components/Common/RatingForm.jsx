import { useState } from 'react';

const RatingForm = ({ storeId, initialRating, onSubmit }) => {
  const [rating, setRating] = useState(initialRating || 0);
  const [hover, setHover] = useState(0);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(storeId, rating);
  };

  return (
    <form onSubmit={handleSubmit} className="rating-form">
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            type="button"
            key={star}
            className={`text-2xl ${star <= (hover || rating) ? 'text-yellow-400' : 'text-gray-300'} transition-colors`}
            onClick={() => setRating(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(rating)}
          >
            ★
          </button>
        ))}
        <span className="ml-2 text-sm text-gray-600">{rating}/5</span>
      </div>
      <button 
        type="submit" 
        className="mt-2 bg-indigo-600 text-white px-3 py-1 rounded text-sm hover:bg-indigo-700 transition-colors"
        disabled={rating === 0}
      >
        {initialRating ? 'Update Rating' : 'Submit Rating'}
      </button>
    </form>
  );
};

export default RatingForm;