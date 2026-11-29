import mysql from 'mysql2/promise';

async function updatePrices() {
  const connection = await mysql.createConnection({
    host: '127.0.0.1',
    port: 3306,
    user: 'root',
    password: '',
    database: 'senyap_kopi'
  });

  console.log('Connected to MySQL. Updating prices...');
  await connection.execute("UPDATE menu_items SET price = 38000 WHERE id = 'cf-03'");
  await connection.execute("UPDATE menu_items SET price = 38000 WHERE id = 'cf-04'");
  await connection.execute("UPDATE menu_items SET price = 39000 WHERE id = 'cf-06'");

  const [rows] = await connection.execute("SELECT id, name, price FROM menu_items ORDER BY id ASC");
  console.log('Current Menu Items in MySQL:');
  console.table(rows);
  await connection.end();
}

updatePrices().catch(console.error);
