const { Rating, Store } = require('../models');

exports.submitRating = async (req, res) => {
  try {
    const userId = req.user.id;
    const { storeId, ratingValue } = req.body;

    if (!storeId || ratingValue == null) {
      return res.status(400).json({ error: 'storeId and ratingValue are required' });
    }

    if (ratingValue < 1 || ratingValue > 5) {
      return res.status(400).json({ error: 'ratingValue must be between 1 and 5' });
    }

    const store = await Store.findByPk(storeId);
    if (!store) {
      return res.status(404).json({ error: 'Store not found' });
    }

    const existingRating = await Rating.findOne({ where: { storeId, userId } });
    if (existingRating) {
      return res.status(400).json({ error: 'You have already rated this store' });
    }

    const newRating = await Rating.create({ storeId, userId, ratingValue });
    res.status(201).json(newRating);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error submitting rating' });
  }
};

exports.updateRating = async (req, res) => {
  try {
    const userId = req.user.id;
    const ratingId = req.params.id;
    const { ratingValue } = req.body;

    if (ratingValue == null || ratingValue < 1 || ratingValue > 5) {
      return res.status(400).json({ error: 'ratingValue must be between 1 and 5' });
    }

    const rating = await Rating.findByPk(ratingId);
    if (!rating) {
      return res.status(404).json({ error: 'Rating not found' });
    }

    if (rating.userId !== userId) {
      return res.status(403).json({ error: 'You can only update your own ratings' });
    }

    rating.ratingValue = ratingValue;
    await rating.save();

    res.json(rating);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error updating rating' });
  }
};
