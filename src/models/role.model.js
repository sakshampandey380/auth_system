const normalizeRole = (role) => {
  if (!role) {
    return null;
  }

  return {
    id: role.id,
    name: role.name,
  };
};

module.exports = {
  normalizeRole,
};
