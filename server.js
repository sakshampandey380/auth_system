const app = require('./src/app');
const env = require('./src/config/env');
const pool = require('./src/config/db');

const startServer = async () => {
  try {
    // ✅ Test DB connection
    const connection = await pool.getConnection();
    console.log('✅ Database connected successfully');
    connection.release();

    // ✅ Start server
    app.listen(env.port, () => {
      console.log(`🚀 Server running on port ${env.port}`);
    });

  } catch (error) {
    // 🔥 PRINT FULL ERROR (IMPORTANT FIX)
    console.error('❌ Failed to start server:');
    console.error(error); // full error
    process.exit(1);
  }
};

startServer();