const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// Get all products for homepage (only showOnHomepage = true)
router.get('/', async (req, res) => {
    try {
        const products = await Product.find({ showOnHomepage: true }).sort({ createdAt: -1 });
        console.log(`📦 Found ${products.length} products for homepage`);
        res.json(products);
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get single product
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        res.json(product);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get products by category (for filtering)
router.get('/category/:cat', async (req, res) => {
    try {
        const products = await Product.find({ 
            category: req.params.cat, 
            showOnHomepage: true 
        });
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;