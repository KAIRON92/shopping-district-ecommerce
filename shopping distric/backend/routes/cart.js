const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');
const auth = require('../middleware/auth');

// Get cart
router.get('/', auth, async (req, res) => {
    try {
        let cart = await Cart.findOne({ userId: req.userId });
        if (!cart) {
            cart = { items: [], totalAmount: 0 };
        }
        console.log('Cart fetched for user:', req.userId);
        res.json(cart);
    } catch (error) {
        console.error('Get cart error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get cart count
router.get('/count', auth, async (req, res) => {
    try {
        let cart = await Cart.findOne({ userId: req.userId });
        const count = cart?.items?.reduce((sum, item) => sum + (item.quantity || 1), 0) || 0;
        res.json({ count });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Add to cart
router.post('/add', auth, async (req, res) => {
    try {
        const { productId, productName, productImage, price, quantity = 1 } = req.body;
        
        console.log('Add to cart request:', { productId, productName, price, userId: req.userId });
        
        let cart = await Cart.findOne({ userId: req.userId });
        
        if (!cart) {
            cart = new Cart({ userId: req.userId, items: [] });
        }
        
        const existingItem = cart.items.find(item => item.productId == productId);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.items.push({ 
                productId: productId.toString(), 
                productName, 
                productImage, 
                price, 
                quantity,
                addedAt: new Date()
            });
        }
        
        cart.updatedAt = Date.now();
        await cart.save();
        
        console.log('✅ Item added to cart');
        res.json({ message: 'Added to cart', cart });
    } catch (error) {
        console.error('Add to cart error:', error);
        res.status(500).json({ message: 'Server error: ' + error.message });
    }
});

// Update quantity
router.put('/update', auth, async (req, res) => {
    try {
        const { productId, quantity } = req.body;
        let cart = await Cart.findOne({ userId: req.userId });
        if (!cart) return res.status(404).json({ message: 'Cart not found' });
        
        const item = cart.items.find(item => item.productId == productId);
        if (!item) return res.status(404).json({ message: 'Item not found' });
        
        if (quantity <= 0) {
            cart.items = cart.items.filter(item => item.productId != productId);
        } else {
            item.quantity = quantity;
        }
        
        cart.updatedAt = Date.now();
        await cart.save();
        res.json({ message: 'Cart updated', cart });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Remove from cart
router.delete('/remove/:productId', auth, async (req, res) => {
    try {
        const cart = await Cart.findOne({ userId: req.userId });
        if (cart) {
            cart.items = cart.items.filter(item => item.productId != req.params.productId);
            cart.updatedAt = Date.now();
            await cart.save();
        }
        res.json({ message: 'Removed from cart' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;