const order = require('../model/order');

const sendemail = require('../utils/sendemail');

const createorder = async (req, res) => {
    try {   
        const {items, totalAmount, address, paymentId} = req.body;
        if (!items || items.length === 0 || !totalAmount || !address ) {
            return res.status(400).json({ message: 'Invalid order data' });
        }  
        else {
            const Order = new order({
                user: req.user._id,
                items,
                totalAmount,
                address,
                paymentId
            });
            await Order.save();
            const message = `dear ${req.user.name}, your order has been placed successfully. Your order details:\nItems: ${items.map(item => `Product ID: ${item.productId}, Quantity: ${item.quantity}, Price: ${item.price}`).join('\n')}\nTotal Amount: ${totalAmount}\nShipping Address: ${address.fullName}, ${address.street}, ${address.city}, ${address.postalCode}, ${address.country}`;
            


            await sendemail(req.user.email, 'Order Confirmation', message);
            res.status(201).json({ message: 'Order created successfully', order: Order });
        }
    } catch (error) {
        console.error('Error creating order:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

const myorders = async (req, res) => {
    try {
        const orders = await order.find({ user: req.user._id }).populate('items.productId', 'name price');
        res.json(orders);
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
const getallorders = async (req, res) => {
    try {
        const orders = await order.find().populate('userId', ' id name ');
        res.json(orders);
    } catch (error) {
        console.error('Error fetching all orders:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

module.exports = { createorder, myorders, getallorders };