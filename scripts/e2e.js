const bcrypt = require('bcrypt');
const pool = require('../src/config/db');
const app = require('../src/app');

const summary = [];

const request = async (baseUrl, method, path, { body, token } = {}) => {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  let data;
  try {
    data = await response.json();
  } catch (error) {
    data = { parseError: true };
  }

  return { status: response.status, data };
};

const record = (name, result) => {
  summary.push({ name, status: result.status, data: result.data });
};

const assertStatus = (result, expectedStatus, label) => {
  if (result.status !== expectedStatus) {
    throw new Error(
      `${label} failed. Expected status ${expectedStatus}, received ${result.status}. Payload: ${JSON.stringify(result.data)}`,
    );
  }
};

const seedRequiredData = async () => {
  const adminHash = await bcrypt.hash('AdminPass123!', 10);

  await pool.execute(
    `INSERT INTO roles (id, name)
     VALUES (1, 'admin'), (2, 'user')
     ON DUPLICATE KEY UPDATE name = VALUES(name)`,
  );

  await pool.execute(
    `INSERT INTO business_elements (id, name)
     VALUES (1, 'products'), (2, 'orders')
     ON DUPLICATE KEY UPDATE name = VALUES(name)`,
  );

  await pool.execute(
    `INSERT INTO access_roles_rules (
       role_id, element_id, read_permission, read_all_permission, create_permission,
       update_permission, update_all_permission, delete_permission, delete_all_permission
     )
     VALUES
       (1, 1, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE),
       (1, 2, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE),
       (2, 1, TRUE, FALSE, TRUE, TRUE, FALSE, FALSE, FALSE)
     ON DUPLICATE KEY UPDATE
       read_permission = VALUES(read_permission),
       read_all_permission = VALUES(read_all_permission),
       create_permission = VALUES(create_permission),
       update_permission = VALUES(update_permission),
       update_all_permission = VALUES(update_all_permission),
       delete_permission = VALUES(delete_permission),
       delete_all_permission = VALUES(delete_all_permission)`,
  );

  await pool.execute('DELETE FROM access_roles_rules WHERE role_id = ? AND element_id = ?', [2, 2]);
  await pool.execute('DELETE FROM users WHERE email IN (?, ?)', [
    'user.e2e@example.com',
    'user.updated@example.com',
  ]);

  await pool.execute(
    `INSERT INTO users (first_name, last_name, email, password, role_id, is_active)
     VALUES (?, ?, ?, ?, ?, TRUE)
     ON DUPLICATE KEY UPDATE
       first_name = VALUES(first_name),
       last_name = VALUES(last_name),
       password = VALUES(password),
       role_id = VALUES(role_id),
       is_active = TRUE`,
    ['System', 'Admin', 'admin@example.com', adminHash, 1],
  );
};

const startServer = () =>
  new Promise((resolve, reject) => {
    const server = app.listen(0, '127.0.0.1', () => resolve(server));
    server.on('error', reject);
  });

const closeServer = (server) =>
  new Promise((resolve) => {
    server.close(resolve);
  });

const printSummary = () => {
  console.log(JSON.stringify(summary, null, 2));
};

const main = async () => {
  let server;

  try {
    await seedRequiredData();
    server = await startServer();
    const address = server.address();
    const baseUrl = `http://127.0.0.1:${address.port}`;

    const registerResult = await request(baseUrl, 'POST', '/register', {
      body: {
        first_name: 'E2E',
        last_name: 'User',
        email: 'user.e2e@example.com',
        password: 'UserPass123!',
        confirm_password: 'UserPass123!',
      },
    });
    record('register_user', registerResult);
    assertStatus(registerResult, 201, 'register_user');

    const loginUser = await request(baseUrl, 'POST', '/login', {
      body: { email: 'user.e2e@example.com', password: 'UserPass123!' },
    });
    record('login_user', loginUser);
    assertStatus(loginUser, 200, 'login_user');
    const userToken = loginUser.data.token;

    const profileGet = await request(baseUrl, 'GET', '/profile', { token: userToken });
    record('get_profile', profileGet);
    assertStatus(profileGet, 200, 'get_profile');

    const profileUpdate = await request(baseUrl, 'PUT', '/profile', {
      token: userToken,
      body: {
        first_name: 'E2E',
        last_name: 'Updated',
        email: 'user.updated@example.com',
      },
    });
    record('update_profile', profileUpdate);
    assertStatus(profileUpdate, 200, 'update_profile');

    const getProductsInitial = await request(baseUrl, 'GET', '/products', { token: userToken });
    record('get_products_initial', getProductsInitial);
    assertStatus(getProductsInitial, 200, 'get_products_initial');

    const createProductPrimary = await request(baseUrl, 'POST', '/products', {
      token: userToken,
      body: {
        name: 'Notebook Pro',
        price: 1499,
        description: 'Primary product for order testing',
      },
    });
    record('create_product_primary', createProductPrimary);
    assertStatus(createProductPrimary, 201, 'create_product_primary');

    const updateProductPrimary = await request(
      baseUrl,
      'PUT',
      `/products/${createProductPrimary.data.id}`,
      {
        token: userToken,
        body: {
          name: 'Notebook Pro Max',
          price: 1799,
          description: 'Updated primary product',
        },
      },
    );
    record('update_product_primary', updateProductPrimary);
    assertStatus(updateProductPrimary, 200, 'update_product_primary');

    const createProductSecondary = await request(baseUrl, 'POST', '/products', {
      token: userToken,
      body: {
        name: 'Mouse Lite',
        price: 499,
        description: 'Secondary product for delete testing',
      },
    });
    record('create_product_secondary', createProductSecondary);
    assertStatus(createProductSecondary, 201, 'create_product_secondary');

    const deleteSecondaryAsUser = await request(
      baseUrl,
      'DELETE',
      `/products/${createProductSecondary.data.id}`,
      { token: userToken },
    );
    record('delete_product_secondary_as_user', deleteSecondaryAsUser);
    assertStatus(deleteSecondaryAsUser, 403, 'delete_product_secondary_as_user');

    const getOrdersBeforeGrant = await request(baseUrl, 'GET', '/orders', { token: userToken });
    record('get_orders_before_permission_grant', getOrdersBeforeGrant);
    assertStatus(getOrdersBeforeGrant, 403, 'get_orders_before_permission_grant');

    const logoutUser = await request(baseUrl, 'POST', '/logout', { token: userToken });
    record('logout_user', logoutUser);
    assertStatus(logoutUser, 200, 'logout_user');

    const profileAfterLogout = await request(baseUrl, 'GET', '/profile', { token: userToken });
    record('get_profile_with_blacklisted_token', profileAfterLogout);
    assertStatus(profileAfterLogout, 401, 'get_profile_with_blacklisted_token');

    const loginAdmin = await request(baseUrl, 'POST', '/login', {
      body: { email: 'admin@example.com', password: 'AdminPass123!' },
    });
    record('login_admin', loginAdmin);
    assertStatus(loginAdmin, 200, 'login_admin');
    const adminToken = loginAdmin.data.token;

    const getAdminPermissions = await request(baseUrl, 'GET', '/admin/permissions', {
      token: adminToken,
    });
    record('get_admin_permissions', getAdminPermissions);
    assertStatus(getAdminPermissions, 200, 'get_admin_permissions');

    const upsertOrdersPermission = await request(baseUrl, 'PUT', '/admin/permissions', {
      token: adminToken,
      body: {
        role_id: 2,
        element_id: 2,
        read_permission: true,
        read_all_permission: false,
        create_permission: true,
        update_permission: false,
        update_all_permission: false,
        delete_permission: false,
        delete_all_permission: false,
      },
    });
    record('upsert_user_orders_permission', upsertOrdersPermission);
    assertStatus(upsertOrdersPermission, 200, 'upsert_user_orders_permission');

    const adminGetAllProducts = await request(baseUrl, 'GET', '/products', { token: adminToken });
    record('admin_get_all_products', adminGetAllProducts);
    assertStatus(adminGetAllProducts, 200, 'admin_get_all_products');

    const adminDeleteSecondary = await request(
      baseUrl,
      'DELETE',
      `/products/${createProductSecondary.data.id}`,
      { token: adminToken },
    );
    record('admin_delete_secondary_product', adminDeleteSecondary);
    assertStatus(adminDeleteSecondary, 200, 'admin_delete_secondary_product');

    const loginUserAgain = await request(baseUrl, 'POST', '/login', {
      body: { email: 'user.updated@example.com', password: 'UserPass123!' },
    });
    record('login_user_after_profile_update', loginUserAgain);
    assertStatus(loginUserAgain, 200, 'login_user_after_profile_update');
    const userTokenAgain = loginUserAgain.data.token;

    const getOrdersAfterGrant = await request(baseUrl, 'GET', '/orders', {
      token: userTokenAgain,
    });
    record('get_orders_after_permission_grant', getOrdersAfterGrant);
    assertStatus(getOrdersAfterGrant, 200, 'get_orders_after_permission_grant');

    const createOrder = await request(baseUrl, 'POST', '/orders', {
      token: userTokenAgain,
      body: { product_id: createProductPrimary.data.id, quantity: 2 },
    });
    record('create_order', createOrder);
    assertStatus(createOrder, 201, 'create_order');

    const getOrdersAfterCreate = await request(baseUrl, 'GET', '/orders', {
      token: userTokenAgain,
    });
    record('get_orders_after_create', getOrdersAfterCreate);
    assertStatus(getOrdersAfterCreate, 200, 'get_orders_after_create');

    const deactivateAccount = await request(baseUrl, 'DELETE', '/account', {
      token: userTokenAgain,
    });
    record('deactivate_account', deactivateAccount);
    assertStatus(deactivateAccount, 200, 'deactivate_account');

    const loginAfterDeactivate = await request(baseUrl, 'POST', '/login', {
      body: { email: 'user.updated@example.com', password: 'UserPass123!' },
    });
    record('login_after_deactivation', loginAfterDeactivate);
    assertStatus(loginAfterDeactivate, 401, 'login_after_deactivation');

    printSummary();
  } catch (error) {
    printSummary();
    console.error(error.stack || error.message);
    process.exitCode = 1;
  } finally {
    if (server) {
      await closeServer(server);
    }
    await pool.end();
  }
};

main();
