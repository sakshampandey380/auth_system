const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const normalizeString = (value) => (typeof value === 'string' ? value.trim() : '');

const isValidEmail = (email) => EMAIL_REGEX.test(normalizeString(email));

const isStrongPassword = (password) => {
  // Minimum 6 chars (you can increase to 8 if needed)
  return typeof password === 'string' && password.trim().length >= 6;
};

const buildValidationResult = (details) => ({
  isValid: details.length === 0,
  details,
});


// 🔥 UPDATED REGISTRATION VALIDATION
const validateRegistration = ({ first_name, last_name, email, password, confirm_password }) => {
  const details = [];

  const firstName = normalizeString(first_name);
  const lastName = normalizeString(last_name);
  const userEmail = normalizeString(email);
  const userPassword = normalizeString(password);
  const confirmPassword = normalizeString(confirm_password);

  if (!firstName) details.push('First name is required');
  if (!lastName) details.push('Last name is required');
  if (!userEmail) details.push('Email is required');

  // 🔥 Email validation (already correct, kept properly structured)
  if (userEmail && !isValidEmail(userEmail)) {
    details.push('Invalid email format');
  }

  if (!userPassword) details.push('Password is required');
  if (!confirmPassword) details.push('Confirm password is required');

  // 🔥 Strong password check (NEW)
  if (userPassword && !isStrongPassword(userPassword)) {
    details.push('Password must be at least 6 characters long');
  }

  if (userPassword && confirmPassword && userPassword !== confirmPassword) {
    details.push('Password and confirm password must match');
  }

  return buildValidationResult(details);
};


// 🔥 UPDATED LOGIN VALIDATION
const validateLogin = ({ email, password }) => {
  const details = [];

  const userEmail = normalizeString(email);
  const userPassword = normalizeString(password);

  if (!userEmail) details.push('Email is required');
  if (!userPassword) details.push('Password is required');

  if (userEmail && !isValidEmail(userEmail)) {
    details.push('Invalid email format');
  }

  return buildValidationResult(details);
};


// 🔥 UPDATED PROFILE VALIDATION
const validateProfileUpdate = ({ first_name, last_name, email }) => {
  const details = [];

  const firstName = normalizeString(first_name);
  const lastName = normalizeString(last_name);
  const userEmail = normalizeString(email);

  if (!firstName) details.push('First name is required');
  if (!lastName) details.push('Last name is required');
  if (!userEmail) details.push('Email is required');

  if (userEmail && !isValidEmail(userEmail)) {
    details.push('Invalid email format');
  }

  return buildValidationResult(details);
};


// 🔥 UPDATED PRODUCT VALIDATION
const validateProductPayload = ({ name, price, description }) => {
  const details = [];

  const productName = normalizeString(name);
  const productDescription = normalizeString(description);

  if (!productName) details.push('Product name is required');

  if (price === undefined || price === null || Number.isNaN(Number(price))) {
    details.push('Price must be a valid number');
  } else if (Number(price) < 0) {
    details.push('Price must be greater than or equal to 0');
  }

  if (!productDescription) details.push('Description is required');

  return buildValidationResult(details);
};


// 🔥 UPDATED ORDER VALIDATION
const validateOrderPayload = ({ product_id, quantity }) => {
  const details = [];

  if (!product_id || Number.isNaN(Number(product_id)) || Number(product_id) <= 0) {
    details.push('Product ID must be a positive number');
  }

  if (!quantity || Number.isNaN(Number(quantity)) || Number(quantity) <= 0) {
    details.push('Quantity must be a positive number');
  }

  return buildValidationResult(details);
};


// 🔥 UPDATED PERMISSION VALIDATION
const validatePermissionPayload = (payload) => {
  const details = [];

  const booleanKeys = [
    'read_permission',
    'read_all_permission',
    'create_permission',
    'update_permission',
    'update_all_permission',
    'delete_permission',
    'delete_all_permission',
  ];

  if (!payload.role_id || Number.isNaN(Number(payload.role_id))) {
    details.push('role_id must be a valid number');
  }

  if (!payload.element_id || Number.isNaN(Number(payload.element_id))) {
    details.push('element_id must be a valid number');
  }

  booleanKeys.forEach((key) => {
    if (payload[key] === undefined) {
      details.push(`${key} is required`);
    }
  });

  return buildValidationResult(details);
};


module.exports = {
  isValidEmail,
  normalizeString,
  validateRegistration,
  validateLogin,
  validateProfileUpdate,
  validateProductPayload,
  validateOrderPayload,
  validatePermissionPayload,
};