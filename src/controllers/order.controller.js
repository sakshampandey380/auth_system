const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/appError');
const { validateOrderPayload } = require('../utils/validator');
const orderService = require('../services/order.services');

const getOrders = asyncHandler(async (req, res) => {
  const orders = orderService.listOrders(req.user.userId, req.permissionRule);
  res.status(200).json(orders);
});

const createOrder = asyncHandler(async (req, res) => {
  const validation = validateOrderPayload(req.body);
  if (!validation.isValid) {
    throw new AppError(400, 'Validation error', validation.details);
  }

  const order = orderService.createOrder(req.body, req.user.userId);
  res.status(201).json(order);
});

module.exports = {
  getOrders,
  createOrder,
};
