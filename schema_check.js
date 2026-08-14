const pool = require('./server/db');
pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'scholarship_applications';").then(res => console.log(res.rows)).finally(() => process.exit());
