const AppError = require('../utils/appError');
const { findProductById } = require('./product.services');

const orders = [];
let nextOrderId = 1;

const listOrders = (userId, permissionRule) => {
  if (permissionRule.read_all_permission) {
    return orders;
  }

  return orders.filter((order) => order.owner_id === userId);
};

const createOrder = ({ product_id, quantity }, userId) => {
  const product = findProductById(product_id);

  if (!product) {
    throw new AppError(404, 'Product not found');
  }

  const order = {
    id: nextOrderId++,
    product_id: Number(product_id),
    quantity: Number(quantity),
    owner_id: userId,
    created_at: new Date().toISOString(),
  };

  orders.push(order);
  return order;
};

module.exports = {
  listOrders,
  createOrder,
};
