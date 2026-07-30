const express = require('express');
const router = express.Router();

// Import pour l'inscription
const { validateRegister } = require("../middlewares/validation");
const { registerUser } = require("../controllers/registerUser");

// Import pour la connexion
const { validateLogin } = require("../middlewares/validationLogin");
const { loginUser } = require("../controllers/loginUser");

// Route d'inscription
router.post('/register', validateRegister, registerUser);

// Route de connexion
router.post('/login', validateLogin, loginUser);


module.exports = router;