const { getDataSource } = require("./data-source");

async function getRepo(entityName) {
  const ds = await getDataSource();
  return ds.getRepository(entityName);
}

module.exports = { getRepo };
