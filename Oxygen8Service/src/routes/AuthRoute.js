/* Importar protect desde AuthService */ 
  const {
    logout,
    login,
    protect
  } = require("../services/AuthService");

  const {
    loginValidator
  } = require("../utils/validators/AuthValidator");
  
  router = require("express").Router();
  
  router.post("/login", loginValidator, login);
  /* Añadir protect */
  router.post("/logout", protect, logout);
  
  
  module.exports = router;