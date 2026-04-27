const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Category = require('../models/Category');
const User = require('../models/User');
const auth = require('../middleware/auth');

// Admin middleware
const isAdmin = async (req, res, next) => {
    try {
        const user = await User.findById(req.userId);
        if (!user || user.role !== 'admin') {
            return res.status(403).json({ message: 'Admin access required' });
        }
        next();
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// ========== DASHBOARD STATS ==========
router.get('/dashboard', auth, isAdmin, async (req, res) => {
    try {
        const totalProducts = await Product.countDocuments();
        const totalUsers = await User.countDocuments();
        const totalCategories = await Category.countDocuments();
        
        res.json({
            totalProducts,
            totalUsers,
            totalCategories,
            recentProducts: await Product.find().sort({ createdAt: -1 }).limit(5)
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// ========== PRODUCT MANAGEMENT ==========
// Get all products (admin)
router.get('/products', auth, isAdmin, async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Add product
// router.post('/products', auth, isAdmin, async (req, res) => {
//     try {
//         const { name, price, image, category, description, stock, showOnHomepage, showPrice, featured } = req.body;
        
//         const product = new Product({
//             name, price, image, category, description, stock,
//             showOnHomepage: showOnHomepage !== undefined ? showOnHomepage : true,
//             showPrice: showPrice !== undefined ? showPrice : true,
//             featured: featured || false
//         });
        
//         await product.save();
//         res.status(201).json({ message: 'Product added', product });
//     } catch (error) {
//         res.status(500).json({ message: 'Server error', error: error.message });
//     }
// });

// Add product (admin)
router.post('/products', auth, isAdmin, async (req, res) => {
    try {
        const { 
            name, price, image, category, description, stock, 
            showOnHomepage, showPrice, featured 
        } = req.body;
        
        const product = new Product({
            name, 
            price, 
            image, 
            category, 
            description, 
            stock: stock || 10,
            showOnHomepage: showOnHomepage === true || showOnHomepage === undefined ? true : false,
            showPrice: showPrice !== false,
            featured: featured || false
        });
        
        await product.save();
        console.log(`✅ Product added: ${name} (Homepage: ${product.showOnHomepage})`);
        res.status(201).json({ message: 'Product added', product });
    } catch (error) {
        console.error('Add product error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});


// Update product
router.put('/products/:id', auth, isAdmin, async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json({ message: 'Product updated', product });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete product
router.delete('/products/:id', auth, isAdmin, async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.json({ message: 'Product deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// ========== CATEGORY MANAGEMENT ==========
router.get('/categories', auth, isAdmin, async (req, res) => {
    try {
        const categories = await Category.find();
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/categories', auth, isAdmin, async (req, res) => {
    try {
        const { name, icon } = req.body;
        const category = new Category({ name, icon });
        await category.save();
        res.status(201).json({ message: 'Category added', category });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

router.delete('/categories/:id', auth, isAdmin, async (req, res) => {
    try {
        await Category.findByIdAndDelete(req.params.id);
        res.json({ message: 'Category deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// ========== USER MANAGEMENT ==========
router.get('/users', auth, isAdmin, async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

router.put('/users/:id/role', auth, isAdmin, async (req, res) => {
    try {
        const { role } = req.body;
        const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
        res.json({ message: 'User role updated', user });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;