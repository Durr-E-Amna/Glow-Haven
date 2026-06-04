const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

exports.createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, notes } = req.body;
    let subtotal = 0;
    const resolvedItems = [];
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) continue;
      subtotal += product.price * item.quantity;
      resolvedItems.push({ product: product._id, name: product.name, image: product.image, quantity: item.quantity, price: product.price });
    }
    const shippingFee = subtotal >= 5000 ? 0 : 200;
    const totalAmount = subtotal + shippingFee;
    const order = await Order.create({
      customer: req.user._id,
      items: resolvedItems,
      subtotal,
      shippingFee,
      totalAmount,
      shippingAddress,
      notes,
      status: 'pending',
      paymentStatus: 'unpaid',
    });
    res.status(201).json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .populate('items.product', 'name image price')
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('customer', 'firstName lastName email')
      .populate('items.product', 'name')
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
