const mongoose = require('mongoose');
const Order = require('../model/order');
const sendemail = require('../utils/sendemail');

const createOrder = async (req, res) => {
    try {
        const { items, totalAmount, address, paymentId, paymentDetails } = req.body;

        if (!items || items.length === 0 || totalAmount == null || !address) {
            return res.status(400).json({ message: 'Invalid order data' });
        }

        if (!address.fullName || !address.street || !address.city || !address.postalCode || !address.country) {
            return res.status(400).json({ message: 'Complete shipping address is required' });
        }

        const order = new Order({
            user: req.user._id,
            items,
            totalAmount,
            address,
            paymentId: paymentId || undefined,
            paymentDetails: paymentDetails || {},
            status: paymentId ? 'paid' : 'pending',
        });

        await order.save();

        const message = `Dear ${req.user.name}, your order has been placed successfully. Your order details:\nItems: ${items
            .map((item) => `Product ID: ${item.productId}, Quantity: ${item.quantity}, Price: ${item.price}`)
            .join('\n')}\nTotal Amount: ${totalAmount}\nShipping Address: ${address.fullName}, ${address.street}, ${address.city}, ${address.postalCode}, ${address.country}`;

        await sendemail(req.user.email, 'Order Confirmation', message);
        res.status(201).json({ message: 'Order created successfully', orderId: order._id, order });
    } catch (error) {
        console.error('Error creating order:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

const myorders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).populate('items.productId', 'name price');
        res.json(orders);
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

const getOrders = async (req, res) => {
    try {
        const orders = await Order.find({}).populate('user', 'id name');
        res.json(orders);
    } catch (error) {
        console.error('Error fetching all orders:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;

        console.log('updateOrderStatus called with:', { id, status, user: req.user && req.user._id });

        if (!status) return res.status(400).json({ message: 'Status is required' });
        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid order id' });

        const order = await Order.findByIdAndUpdate(id, { status }, { new: true }).populate('items.productId', 'name price');
        if (!order) return res.status(404).json({ message: 'Order not found' });

        res.json({ message: 'Order status updated successfully', order });
    } catch (error) {
        console.error('Error updating order status:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

module.exports = { createOrder, myorders, getOrders, updateOrderStatus };