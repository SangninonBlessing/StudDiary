const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const db =require("./config/db");
app.use(cors());
app.use(express.json());

// test route
app.get("/", (req, res) => {
  res.send("StudDiary API");
});
app.get("/api/test", (req, res) => {
  res.json({ message: "test du backend" });
});
app.get("/api/test-db", (req, res) => {
  db.query("SELECT * from utilisateurs", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "BD opérationnelle" });
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Serveur lancé sur le port ${PORT}`);
});