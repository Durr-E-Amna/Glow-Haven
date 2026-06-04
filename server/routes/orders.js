// routes/orders.js
const express = require('express');
const r1 = express.Router();
const { createOrder, getMyOrders, getAllOrders, updateOrderStatus } = require('../controllers/ordersController');
const { protect, adminOnly, customerOnly } = require('../middleware/auth');
r1.post('/', protect, customerOnly, createOrder);
r1.get('/my', protect, getMyOrders);
r1.get('/all', protect, adminOnly, getAllOrders);
r1.patch('/:id/status', protect, adminOnly, updateOrderStatus);
module.exports = r1;
