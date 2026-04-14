const AppError = require('../utils/appError');

const products = [];
let nextProductId = 1;

const listProducts = (userId, permissionRule) => {
  if (permissionRule.read_all_permission) {
    return products;
  }

  return products.filter((product) => product.owner_id === userId);
};

const createProduct = ({ name, price, description }, ownerId) => {
  const product = {
    id: nextProductId++,
    name: name.trim(),
    price: Number(price),
    description: description.trim(),
    owner_id: ownerId,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  products.push(product);
  return product;
};

const findProductById = (productId) =>
  products.find((product) => product.id === Number(productId));


// 🔥 UPDATED UPDATE FUNCTION (OWN vs ALL LOGIC)
const updateProduct = (productId, payload, userId, permissionRule) => {
  const product = findProductById(productId);

  if (!product) {
    throw new AppError(404, 'Resource not found');
  }

  // 🔥 Explicit OWN vs ALL logic
  if (!permissionRule.update_all_permission) {
    if (!permissionRule.update_permission) {
      throw new AppError(403, 'Forbidden: update not allowed');
    }

    if (product.owner_id !== userId) {
      throw new AppError(403, 'Forbidden: can only update your own product');
    }
  }

  // ✅ Perform update
  product.name = payload.name.trim();
  product.price = Number(payload.price);
  product.description = payload.description.trim();
  product.updated_at = new Date().toISOString();

  return product;
};


// 🔥 UPDATED DELETE FUNCTION (OWN vs ALL LOGIC)
const deleteProduct = (productId, userId, permissionRule) => {
  const productIndex = products.findIndex(
    (product) => product.id === Number(productId)
  );

  if (productIndex === -1) {
    throw new AppError(404, 'Resource not found');
  }

  const product = products[productIndex];

  // 🔥 Explicit OWN vs ALL logic
  if (!permissionRule.delete_all_permission) {
    if (!permissionRule.delete_permission) {
      throw new AppError(403, 'Forbidden: delete not allowed');
    }

    if (product.owner_id !== userId) {
      throw new AppError(403, 'Forbidden: can only delete your own product');
    }
  }

  products.splice(productIndex, 1);
  return { message: 'Product deleted successfully' };
};


module.exports = {
  products,
  listProducts,
  createProduct,
  findProductById,
  updateProduct,
  deleteProduct,
};