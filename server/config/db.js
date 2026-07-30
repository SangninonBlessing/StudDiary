const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "studdiary",
  connectionLimit: 10,
  waitForConnections: true,
  queueLimit: 0
});

// Test de connexion
pool.getConnection()
  .then(connection => {
    console.log("Connexion réussie");
    connection.release();
  })
  .catch(err => {
    console.error("Erreur de connexion", err.message);
  });

module.exports = pool;
