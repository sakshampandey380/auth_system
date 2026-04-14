USE auth_system;

INSERT INTO roles (id, name)
VALUES
  (1, 'admin'),
  (2, 'user')
ON DUPLICATE KEY UPDATE
  name = VALUES(name);

INSERT INTO business_elements (id, name)
VALUES
  (1, 'products'),
  (2, 'orders')
ON DUPLICATE KEY UPDATE
  name = VALUES(name);

INSERT INTO access_roles_rules (
  role_id,
  element_id,
  read_permission,
  read_all_permission,
  create_permission,
  update_permission,
  update_all_permission,
  delete_permission,
  delete_all_permission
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
  delete_all_permission = VALUES(delete_all_permission);
