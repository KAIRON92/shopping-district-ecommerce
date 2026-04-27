const express = require('express');
const router = express.Router();
const Wishlist = require('../models/Wishlist');
const auth = require('../middleware/auth');

// Get wishlist
router.get('/', auth, async (req, res) => {
    try {
        const wishlist = await Wishlist.find({ userId: req.userId }).sort({ addedAt: -1 });
        console.log('Wishlist fetched for user:', req.userId, 'items:', wishlist.length);
        res.json(wishlist);
    } catch (error) {
        console.error('Get wishlist error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Add to wishlist
router.post('/add', auth, async (req, res) => {
    try {
        const { productId, productName, productImage, price } = req.body;
        
        console.log('Add to wishlist request:', { productId, productName, userId: req.userId });
        
        // Check if already exists
        const existing = await Wishlist.findOne({ userId: req.userId, productId: productId.toString() });
        if (existing) {
            return res.status(400).json({ message: 'Product already in wishlist' });
        }
        
        const wishlistItem = new Wishlist({
            userId: req.userId,
            productId: productId.toString(),
            productName,
            productImage,
            price: price || 0
        });
        
        await wishlistItem.save();
        console.log('✅ Item added to wishlist');
        res.status(201).json({ message: 'Added to wishlist', item: wishlistItem });
    } catch (error) {
        console.error('Add to wishlist error:', error);
        res.status(500).json({ message: 'Server error: ' + error.message });
    }
});

// Remove from wishlist
router.delete('/:id', auth, async (req, res) => {
    try {
        await Wishlist.findOneAndDelete({ _id: req.params.id, userId: req.userId });
        console.log('Item removed from wishlist:', req.params.id);
        res.json({ message: 'Removed from wishlist' });
    } catch (error) {
        console.error('Remove wishlist error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;