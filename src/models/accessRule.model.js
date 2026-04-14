const normalizeAccessRule = (rule) => {
  if (!rule) {
    return null;
  }

  return {
    id: rule.id,
    role_id: rule.role_id,
    element_id: rule.element_id,
    read_permission: Boolean(rule.read_permission),
    read_all_permission: Boolean(rule.read_all_permission),
    create_permission: Boolean(rule.create_permission),
    update_permission: Boolean(rule.update_permission),
    update_all_permission: Boolean(rule.update_all_permission),
    delete_permission: Boolean(rule.delete_permission),
    delete_all_permission: Boolean(rule.delete_all_permission),
    role_name: rule.role_name,
    element_name: rule.element_name,
    created_at: rule.created_at,
    updated_at: rule.updated_at,
  };
};

module.exports = {
  normalizeAccessRule,
};
