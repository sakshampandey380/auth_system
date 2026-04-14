const pool = require('../config/db');
const { normalizeAccessRule } = require('../models/accessRule.model');
const { normalizeBusinessElement } = require('../models/bussiness.model');
const { normalizeRole } = require('../models/role.model');
const AppError = require('../utils/appError');

const ACTION_COLUMN_MAP = {
  read: 'read_permission',
  read_all: 'read_all_permission',
  create: 'create_permission',
  update: 'update_permission',
  update_all: 'update_all_permission',
  delete: 'delete_permission',
  delete_all: 'delete_all_permission',
};

const getRoleById = async (roleId) => {
  const [rows] = await pool.execute('SELECT id, name FROM roles WHERE id = ? LIMIT 1', [roleId]);
  return normalizeRole(rows[0] || null);
};

const getBusinessElementByName = async (resourceName) => {
  const [rows] = await pool.execute(
    'SELECT id, name FROM business_elements WHERE name = ? LIMIT 1',
    [resourceName],
  );

  return normalizeBusinessElement(rows[0] || null);
};

const getPermissionRule = async (roleId, resourceName) => {
  const businessElement = await getBusinessElementByName(resourceName);

  if (!businessElement) {
    return null;
  }

  const [rows] = await pool.execute(
    `SELECT id, role_id, element_id, read_permission, read_all_permission, create_permission,
            update_permission, update_all_permission, delete_permission, delete_all_permission,
            created_at, updated_at
     FROM access_roles_rules
     WHERE role_id = ? AND element_id = ?
     LIMIT 1`,
    [roleId, businessElement.id],
  );

  return normalizeAccessRule(rows[0] || null);
};

const getActionColumn = (action) => ACTION_COLUMN_MAP[action];

const getPermissionsOverview = async () => {
  const [rows] = await pool.execute(
    `SELECT arr.id, arr.role_id, arr.element_id, arr.read_permission, arr.read_all_permission,
            arr.create_permission, arr.update_permission, arr.update_all_permission,
            arr.delete_permission, arr.delete_all_permission, arr.created_at, arr.updated_at,
            r.name AS role_name, be.name AS element_name
     FROM access_roles_rules arr
     INNER JOIN roles r ON r.id = arr.role_id
     INNER JOIN business_elements be ON be.id = arr.element_id
     ORDER BY r.id, be.id`,
  );

  return rows.map(normalizeAccessRule);
};

const upsertPermissionRule = async (payload) => {
  const role = await getRoleById(payload.role_id);
  if (!role) {
    throw new AppError(404, 'Role not found');
  }

  const [businessRows] = await pool.execute(
    'SELECT id, name FROM business_elements WHERE id = ? LIMIT 1',
    [payload.element_id],
  );

  const businessElement = normalizeBusinessElement(businessRows[0] || null);
  if (!businessElement) {
    throw new AppError(404, 'Business element not found');
  }

  await pool.execute(
    `INSERT INTO access_roles_rules (
        role_id, element_id, read_permission, read_all_permission, create_permission,
        update_permission, update_all_permission, delete_permission, delete_all_permission
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        read_permission = VALUES(read_permission),
        read_all_permission = VALUES(read_all_permission),
        create_permission = VALUES(create_permission),
        update_permission = VALUES(update_permission),
        update_all_permission = VALUES(update_all_permission),
        delete_permission = VALUES(delete_permission),
        delete_all_permission = VALUES(delete_all_permission)`,
    [
      Number(payload.role_id),
      Number(payload.element_id),
      Boolean(payload.read_permission),
      Boolean(payload.read_all_permission),
      Boolean(payload.create_permission),
      Boolean(payload.update_permission),
      Boolean(payload.update_all_permission),
      Boolean(payload.delete_permission),
      Boolean(payload.delete_all_permission),
    ],
  );

  const [rows] = await pool.execute(
    `SELECT arr.id, arr.role_id, arr.element_id, arr.read_permission, arr.read_all_permission,
            arr.create_permission, arr.update_permission, arr.update_all_permission,
            arr.delete_permission, arr.delete_all_permission, arr.created_at, arr.updated_at,
            r.name AS role_name, be.name AS element_name
     FROM access_roles_rules arr
     INNER JOIN roles r ON r.id = arr.role_id
     INNER JOIN business_elements be ON be.id = arr.element_id
     WHERE arr.role_id = ? AND arr.element_id = ?
     LIMIT 1`,
    [payload.role_id, payload.element_id],
  );

  return normalizeAccessRule(rows[0] || null);
};

const isAdminRole = async (roleId) => {
  const role = await getRoleById(roleId);
  return Boolean(role && role.name.toLowerCase() === 'admin');
};

module.exports = {
  ACTION_COLUMN_MAP,
  getActionColumn,
  getBusinessElementByName,
  getPermissionRule,
  getPermissionsOverview,
  upsertPermissionRule,
  isAdminRole,
};
