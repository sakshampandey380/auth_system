const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/appError');
const { validateProductPayload } = require('../utils/validator');
const productService = require('../services/product.services');

const getProducts = asyncHandler(async (req, res) => {
  const products = productService.listProducts(req.user.userId, req.permissionRule);
  res.status(200).json(products);
});

const createProduct = asyncHandler(async (req, res) => {
  const validation = validateProductPayload(req.body);
  if (!validation.isValid) {
    throw new AppError(400, 'Validation error', validation.details);
  }

  const product = productService.createProduct(req.body, req.user.userId);
  res.status(201).json(product);
});

const updateProduct = asyncHandler(async (req, res) => {
  const validation = validateProductPayload(req.body);
  if (!validation.isValid) {
    throw new AppError(400, 'Validation error', validation.details);
  }

  const product = productService.updateProduct(
    req.params.id,
    req.body,
    req.user.userId,
    req.permissionRule
  );

  if (!product) {
    throw new AppError(403, 'Forbidden: cannot update this product');
  }

  res.status(200).json(product);
});

const deleteProduct = asyncHandler(async (req, res) => {
  const result = productService.deleteProduct(
    req.params.id,
    req.user.userId,
    req.permissionRule
  );

  if (!result) {
    throw new AppError(403, 'Forbidden: cannot delete this product');
  }

  res.status(200).json(result);
});

module.exports = {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};