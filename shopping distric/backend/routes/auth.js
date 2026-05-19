// const auth = require('../middleware/auth');
// const express = require('express');
// const router = express.Router();
// const jwt = require('jsonwebtoken');
// const User = require('../models/User');

// // Signup
// router.post('/signup', async (req, res) => {
//     try {
//         const { name, email, phone, password } = req.body;
        
//         const existingUser = await User.findOne({ email });
//         if (existingUser) {
//             return res.status(400).json({ message: 'Email already registered' });
//         }
        
//         const user = new User({ name, email, phone, password });
//         await user.save();
        
//         const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
        
//         res.status(201).json({
//             message: 'User created successfully',
//             token,
//             user: { id: user._id, name: user.name, email: user.email }
//         });
//     } catch (error) {
//         res.status(500).json({ message: 'Server error', error: error.message });
//     }
// });

// // Login
// router.post('/login', async (req, res) => {
//     try {
//         const { email, password } = req.body;
        
//         const user = await User.findOne({ email });
//         if (!user) {
//             return res.status(401).json({ message: 'Invalid credentials' });
//         }
        
//         const isMatch = await user.comparePassword(password);
//         if (!isMatch) {
//             return res.status(401).json({ message: 'Invalid credentials' });
//         }
        
//         const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
        
//         res.json({
//             message: 'Login successful',
//             token,
//             user: { id: user._id, name: user.name, email: user.email, phone: user.phone, location: user.location }
//         });
//     } catch (error) {
//         res.status(500).json({ message: 'Server error', error: error.message });
//     }
// });

// // Get user profile
// router.get('/profile', require('../middleware/auth'), async (req, res) => {
//     try {
//         const user = await User.findById(req.userId).select('-password');
//         res.json(user);
//     } catch (error) {
//         res.status(500).json({ message: 'Server error' });
//     }
// });

// // Update user location
// router.put('/location', require('../middleware/auth'), async (req, res) => {
//     try {
//         const { country, countryName, phoneCode, address, fullDisplay } = req.body;
        
//         const user = await User.findById(req.userId);
//         if (!user) {
//             return res.status(404).json({ message: 'User not found' });
//         }
        
//         user.location = { country, countryName, phoneCode, address, fullDisplay };
//         await user.save();
        
//         res.json({ message: 'Location saved successfully', location: user.location });
//     } catch (error) {
//         res.status(500).json({ message: 'Server error' });
//     }
// });

// module.exports = router;

// // Update user location
// router.put('/location', auth, async (req, res) => {
//     try {
//         const { country, countryName, phoneCode, address, fullDisplay } = req.body;
        
//         const user = await User.findById(req.userId);
//         if (!user) {
//             return res.status(404).json({ message: 'User not found' });
//         }
        
//         user.location = { country, countryName, phoneCode, address, fullDisplay };
//         await user.save();
        
//         res.json({ 
//             message: 'Location saved successfully', 
//             location: user.location 
//         });
//     } catch (error) {
//         console.error('Location save error:', error);
//         res.status(500).json({ message: 'Server error' });
//     }
// });

// // Get user location
// router.get('/location', auth, async (req, res) => {
//     try {
//         const user = await User.findById(req.userId).select('location');
//         res.json({ location: user.location || {} });
//     } catch (error) {
//         res.status(500).json({ message: 'Server error' });
//     }
// });

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

// Signup
router.post('/signup', async (req, res) => {
    try {
        console.log('📝 Signup request:', req.body);
        
        const { name, email, phone, password } = req.body;
        
        // Validation
        if (!name || !email || !phone || !password) {
            return res.status(400).json({ message: 'All fields are required' });
        }
        
        // Check existing user
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'Email already registered' });
        }
        
        // Create user (password will be hashed by pre-save hook)
        const user = new User({ name, email, phone, password });
        await user.save();
        
        // Generate token
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'my_secret_key', { expiresIn: '7d' });
        
        console.log('✅ User created:', email);
        
        res.status(201).json({
            message: 'User created successfully',
            token,
            user: { id: user._id, name: user.name, email: user.email, phone: user.phone }
        });
    } catch (error) {
        console.error('❌ Signup error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        console.log('🔐 Login request:', req.body.email);
        
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password required' });
        }
        
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'my_secret_key', { expiresIn: '7d' });
        
        console.log('✅ Login successful:', email);
        
        res.json({
            message: 'Login successful',
            token,
            user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role }
        });
    } catch (error) {
        console.error('❌ Login error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get user profile
router.get('/profile', auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('-password');
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Update user location
router.put('/location', auth, async (req, res) => {
    try {
        const { country, countryName, phoneCode, address, fullDisplay } = req.body;
        
        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        user.location = { country, countryName, phoneCode, address, fullDisplay };
        await user.save();
        
        res.json({ message: 'Location saved successfully', location: user.location });
    } catch (error) {
        console.error('Location save error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get user location
router.get('/location', auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('location');
        res.json({ location: user.location || {} });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;