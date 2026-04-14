const state = {
  token: localStorage.getItem('auth_token') || '',
  user: JSON.parse(localStorage.getItem('auth_user') || 'null'),
};

const responseOutput = document.getElementById('response-output');
const profileOutput = document.getElementById('profile-output');
const permissionsOutput = document.getElementById('permissions-output');
const sessionStatus = document.getElementById('session-status');
const productsList = document.getElementById('products-list');
const ordersList = document.getElementById('orders-list');

const setResponse = (payload) => {
  responseOutput.textContent = JSON.stringify(payload, null, 2);
};

const updateSessionBadge = () => {
  if (state.user) {
    sessionStatus.textContent = `${state.user.first_name} (${state.user.email})`;
    return;
  }

  sessionStatus.textContent = 'Guest Mode';
};

const saveSession = (token, user) => {
  state.token = token;
  state.user = user;
  localStorage.setItem('auth_token', token);
  localStorage.setItem('auth_user', JSON.stringify(user));
  updateSessionBadge();
};

const clearSession = () => {
  state.token = '';
  state.user = null;
  localStorage.removeItem('auth_token');
  localStorage.removeItem('auth_user');
  updateSessionBadge();
};

const authHeaders = () => ({
  'Content-Type': 'application/json',
  ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
});

const apiRequest = async (url, options = {}) => {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...authHeaders(),
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({ error: 'Unexpected response' }));
  setResponse(data);

  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data;
};

const renderProducts = (products) => {
  productsList.innerHTML = '';

  if (!products.length) {
    productsList.innerHTML = '<div class="list-card">No products available yet.</div>';
    return;
  }

  products.forEach((product) => {
    const card = document.createElement('article');
    card.className = 'list-card';
    card.innerHTML = `
      <h4>${product.name}</h4>
      <p>${product.description}</p>
      <small>ID ${product.id} • Owner ${product.owner_id} • ₹${product.price}</small>
      <div class="list-actions">
        <button data-action="edit-product" data-id="${product.id}">Edit</button>
        <button class="danger-button" data-action="delete-product" data-id="${product.id}">Delete</button>
      </div>
    `;
    productsList.appendChild(card);
  });
};

const renderOrders = (orders) => {
  ordersList.innerHTML = '';

  if (!orders.length) {
    ordersList.innerHTML = '<div class="list-card">No orders available yet.</div>';
    return;
  }

  orders.forEach((order) => {
    const card = document.createElement('article');
    card.className = 'list-card';
    card.innerHTML = `
      <h4>Order #${order.id}</h4>
      <p>Product ID: ${order.product_id}</p>
      <small>Quantity ${order.quantity} • Owner ${order.owner_id}</small>
    `;
    ordersList.appendChild(card);
  });
};

const loadProfile = async () => {
  const profile = await apiRequest('/profile');
  profileOutput.textContent = JSON.stringify(profile, null, 2);
  document.querySelector('#profile-form [name="first_name"]').value = profile.first_name || '';
  document.querySelector('#profile-form [name="last_name"]').value = profile.last_name || '';
  document.querySelector('#profile-form [name="email"]').value = profile.email || '';
  state.user = profile;
  localStorage.setItem('auth_user', JSON.stringify(profile));
  updateSessionBadge();
};

const loadProducts = async () => {
  const products = await apiRequest('/products');
  renderProducts(products);
};

const loadOrders = async () => {
  const orders = await apiRequest('/orders');
  renderOrders(orders);
};

const loadPermissions = async () => {
  const permissions = await apiRequest('/admin/permissions');
  permissionsOutput.textContent = JSON.stringify(permissions, null, 2);
};

document.getElementById('register-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const payload = Object.fromEntries(formData.entries());

  try {
    await apiRequest('/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    event.currentTarget.reset();
  } catch (error) {
    console.error(error);
  }
});

document.getElementById('login-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const payload = Object.fromEntries(formData.entries());

  try {
    const data = await apiRequest('/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    saveSession(data.token, data.user);
    await Promise.allSettled([loadProfile(), loadProducts(), loadOrders(), loadPermissions()]);
    event.currentTarget.reset();
  } catch (error) {
    console.error(error);
  }
});

document.getElementById('logout-button').addEventListener('click', async () => {
  try {
    await apiRequest('/logout', { method: 'POST' });
  } catch (error) {
    console.error(error);
  } finally {
    clearSession();
    profileOutput.textContent = '';
    permissionsOutput.textContent = '';
    productsList.innerHTML = '';
    ordersList.innerHTML = '';
  }
});

document.getElementById('profile-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const payload = Object.fromEntries(formData.entries());

  try {
    const profile = await apiRequest('/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    profileOutput.textContent = JSON.stringify(profile, null, 2);
  } catch (error) {
    console.error(error);
  }
});

document.getElementById('product-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const payload = Object.fromEntries(formData.entries());

  try {
    await apiRequest('/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    event.currentTarget.reset();
    await loadProducts();
  } catch (error) {
    console.error(error);
  }
});

document.getElementById('order-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const payload = Object.fromEntries(formData.entries());

  try {
    await apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    event.currentTarget.reset();
    await loadOrders();
  } catch (error) {
    console.error(error);
  }
});

document.getElementById('permission-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const payload = {
    role_id: Number(formData.get('role_id')),
    element_id: Number(formData.get('element_id')),
    read_permission: formData.get('read_permission') === 'on',
    read_all_permission: formData.get('read_all_permission') === 'on',
    create_permission: formData.get('create_permission') === 'on',
    update_permission: formData.get('update_permission') === 'on',
    update_all_permission: formData.get('update_all_permission') === 'on',
    delete_permission: formData.get('delete_permission') === 'on',
    delete_all_permission: formData.get('delete_all_permission') === 'on',
  };

  try {
    const permission = await apiRequest('/admin/permissions', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    permissionsOutput.textContent = JSON.stringify(permission, null, 2);
    await loadPermissions();
  } catch (error) {
    console.error(error);
  }
});

document.getElementById('load-profile').addEventListener('click', () => loadProfile().catch(console.error));
document.getElementById('load-products').addEventListener('click', () => loadProducts().catch(console.error));
document.getElementById('load-orders').addEventListener('click', () => loadOrders().catch(console.error));
document.getElementById('load-permissions').addEventListener('click', () => loadPermissions().catch(console.error));

document.getElementById('delete-account').addEventListener('click', async () => {
  try {
    await apiRequest('/account', { method: 'DELETE' });
    clearSession();
    profileOutput.textContent = '';
  } catch (error) {
    console.error(error);
  }
});

productsList.addEventListener('click', async (event) => {
  const action = event.target.dataset.action;
  const productId = event.target.dataset.id;

  if (!action || !productId) {
    return;
  }

  try {
    if (action === 'delete-product') {
      await apiRequest(`/products/${productId}`, { method: 'DELETE' });
      await loadProducts();
      return;
    }

    if (action === 'edit-product') {
      const name = prompt('Updated product name');
      const price = prompt('Updated price');
      const description = prompt('Updated description');

      if (!name || !price || !description) {
        return;
      }

      await apiRequest(`/products/${productId}`, {
        method: 'PUT',
        body: JSON.stringify({ name, price, description }),
      });
      await loadProducts();
    }
  } catch (error) {
    console.error(error);
  }
});

updateSessionBadge();

if (state.token) {
  Promise.allSettled([loadProfile(), loadProducts(), loadOrders(), loadPermissions()]);
}
