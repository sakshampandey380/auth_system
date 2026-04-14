const normalizeBusinessElement = (element) => {
  if (!element) {
    return null;
  }

  return {
    id: element.id,
    name: element.name,
  };
};

module.exports = {
  normalizeBusinessElement,
};
