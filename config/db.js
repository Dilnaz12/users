const { Pool } = require('pg');

const pool = new Pool({
 connectionString: 'postgresql://dilnaz:7R8CF34JhT9wdiwV12TCWpDk9v1IRV02@dpg-d283hr8gjchc738sfcqg-a.oregon-postgres.render.com/users_db_b6q4',
 ssl:{rejectUnauthorized: false }
});

module.exports = pool;