// Charger les variables d'environnement
require("dotenv").config();

const express = require("express");
const cors = require("cors"); //pour la connexion front-back

const app = express();

// Middleware globaux
app.use(cors());
app.use(express.json());

// Connexion DB
const db = require("./config/db");

// Routes de test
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

// Routeur d'authentification
const authRoutes = require('./routes/auth');

// Utiliser le router d'authentification
app.use("/api/auth", authRoutes);
console.log("Route auth enregistrée");

// Routes protégées 
const protectedRoutes = require("./routes/protected");
app.use("/api", protectedRoutes);
console.log("Routes protégées enregistrées");

// Démarrage du serveur
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Serveur lancé sur le port ${PORT}`);
});

