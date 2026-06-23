const order = require('../model/order');
const User = require('../model/User');
const Product = require('../model/Product');

const getadminstats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({role: 'user'});
        const totalProducts = await Product.countDocuments({});
        const totalOrders = await order.countDocuments({});


        const orders = await order.find({});

    const totalrevenuedata = orders.reduce((acc, orderItem) => {
        const amount = Number(orderItem.totalAmount ?? orderItem.totalPrice ?? 0);
        return acc + (Number.isFinite(amount) ? amount : 0);
    }, 0);

    console.log("Revenue:", totalrevenuedata);

    res.json({
        totalUsers,
        totalOrders,
        totalProducts,
        totalRevenue: totalrevenuedata ,
    });
    }
catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({ message: 'Internal server error' });
}
};

module.exports = { getadminstats };