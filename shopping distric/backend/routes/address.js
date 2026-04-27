const express = require('express');
const router = express.Router();
const Address = require('../models/Address');
const auth = require('../middleware/auth');

// Get all addresses of user
router.get('/', auth, async (req, res) => {
    try {
        const addresses = await Address.find({ userId: req.userId }).sort({ isDefault: -1, createdAt: -1 });
        res.json(addresses);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get single address
router.get('/:id', auth, async (req, res) => {
    try {
        const address = await Address.findOne({ _id: req.params.id, userId: req.userId });
        if (!address) return res.status(404).json({ message: 'Address not found' });
        res.json(address);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Add new address
router.post('/', auth, async (req, res) => {
    try {
        const { fullName, phone, addressLine1, addressLine2, city, state, pincode, landmark, addressType, isDefault } = req.body;
        
        // If this is default, remove default from other addresses
        if (isDefault) {
            await Address.updateMany({ userId: req.userId }, { isDefault: false });
        }
        
        const address = new Address({
            userId: req.userId,
            fullName,
            phone,
            addressLine1,
            addressLine2,
            city,
            state,
            pincode,
            landmark,
            addressType,
            isDefault: isDefault || false
        });
        
        await address.save();
        res.status(201).json({ message: 'Address added', address });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Update address
router.put('/:id', auth, async (req, res) => {
    try {
        const { fullName, phone, addressLine1, addressLine2, city, state, pincode, landmark, addressType, isDefault } = req.body;
        
        if (isDefault) {
            await Address.updateMany({ userId: req.userId }, { isDefault: false });
        }
        
        const address = await Address.findOneAndUpdate(
            { _id: req.params.id, userId: req.userId },
            { fullName, phone, addressLine1, addressLine2, city, state, pincode, landmark, addressType, isDefault, updatedAt: Date.now() },
            { new: true }
        );
        
        if (!address) return res.status(404).json({ message: 'Address not found' });
        res.json({ message: 'Address updated', address });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete address
router.delete('/:id', auth, async (req, res) => {
    try {
        const address = await Address.findOneAndDelete({ _id: req.params.id, userId: req.userId });
        if (!address) return res.status(404).json({ message: 'Address not found' });
        res.json({ message: 'Address deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Set default address
router.put('/:id/default', auth, async (req, res) => {
    try {
        await Address.updateMany({ userId: req.userId }, { isDefault: false });
        const address = await Address.findOneAndUpdate(
            { _id: req.params.id, userId: req.userId },
            { isDefault: true },
            { new: true }
        );
        if (!address) return res.status(404).json({ message: 'Address not found' });
        res.json({ message: 'Default address set', address });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;