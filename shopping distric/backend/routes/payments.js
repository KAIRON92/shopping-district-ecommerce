const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
    try {
        const payments = await Payment.find({ userId: req.userId });
        const cards = payments.filter(p => p.type === 'card');
        const upi = payments.filter(p => p.type === 'upi');
        const bnpl = payments.filter(p => p.type === 'bnpl');
        res.json({ cards, upi, bnpl });
    } catch (error) { res.status(500).json({ message: 'Server error' }); }
});

router.post('/', auth, async (req, res) => {
    try {
        const { type, isDefault, ...data } = req.body;
        if (isDefault) await Payment.updateMany({ userId: req.userId, type }, { isDefault: false });
        const payment = new Payment({ userId: req.userId, type, isDefault, ...data });
        await payment.save();
        res.status(201).json({ message: 'Payment added', payment });
    } catch (error) { res.status(500).json({ message: 'Server error' }); }
});

router.put('/:id/default', auth, async (req, res) => {
    try {
        const payment = await Payment.findOne({ _id: req.params.id, userId: req.userId });
        if (!payment) return res.status(404).json({ message: 'Not found' });
        await Payment.updateMany({ userId: req.userId, type: payment.type }, { isDefault: false });
        payment.isDefault = true;
        await payment.save();
        res.json({ message: 'Default updated' });
    } catch (error) { res.status(500).json({ message: 'Server error' }); }
});

router.delete('/:id', auth, async (req, res) => {
    try {
        await Payment.findOneAndDelete({ _id: req.params.id, userId: req.userId });
        res.json({ message: 'Payment deleted' });
    } catch (error) { res.status(500).json({ message: 'Server error' }); }
});

module.exports = router;