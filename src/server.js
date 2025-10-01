require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./db/models');

const port = process.env.PORT || 3000;

(async () => {
  try {
    await sequelize.authenticate();
    app.listen(port, () => console.log(`API listening on :${port}`));
  } catch (err) {
    console.error('DB connection error', err);
    process.exit(1);
  }
})();
