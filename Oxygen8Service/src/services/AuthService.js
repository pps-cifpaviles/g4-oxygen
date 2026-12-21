
/* Añadimos la constante jwt */
/* DanielGarciaMiyares 20/12/2026 */
const jwt = require("jsonwebtoken");


const asyncHandler = require("express-async-handler");
const bcrypt = require("bcryptjs");

const OxygenError = require("../utils/OxygenError");
const createToken = require("../utils/Tokens");
const AuthValidator = require("../utils/validators/AuthValidator");
const userModel = require("../models/UserModel");



// @desc    Get user
// @route   GET /api/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res, next) => {
  const user = await userModel.findOne({ username: req.body.username })
	.select("+password")
	.exec();

  if (!user || !bcrypt.compareSync(req.body.password, user.password)) {
    res.status(404).json({ errors:[new Error("Incorrect username or password ")]});
  }else
  {
    user.active=true;
    await user.save();
    const token = createToken(user._id);
    const safeUser = user.toObject();
    delete safeUser.password;
    res.status(200).json({ user: user,token:token });
  }
});


// exports.protect hasta el 20/12/2026
/******************************************************

// @desc  make sure the user is logged in
exports.protect = asyncHandler(async (req, res, next) => {
  const authValidator = new AuthValidator();

  const token = authValidator.getToken(req.headers.authorization);
  const decoded = authValidator.tokenVerification(token);
  const currentUser = await authValidator.checkCurrentUserExist(decoded);
  authValidator.checkCurrentUserIsActive(currentUser);
  req.user = currentUser;
  next();
});


****************************************************/

/* Hacemos cambios en el exports.protect */
/* DanielGarciaMiyares 20/12/2026 */

exports.protect = asyncHandler(async (req, res, next) => {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token) return next(new OxygenError("No autenticado", 401));

  const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
  const currentUser = await userModel
    .findById(decoded.id || decoded.userId)
    .select("-password");

  if (!currentUser || currentUser.active === false) {
    return next(new OxygenError("Usuario no válido o inactivo", 401));
  }

  req.user = currentUser;
  next();
});


/* Creación del método exports.soloPropietario */
/* DanielGarciaMiyares 20/12/2026 */

exports.soloPropietario = (req, res, next) => {
  if (
    req.params.userId &&
    req.params.userId.toString() !== req.user._id.toString()
  ) {
    return next(new OxygenError("No autorizado", 403));
  }
  next();
};

/* Fin Creación del método exports.soloPropietario */



//desc  Authorization (User Permissions)
exports.allowTo = (...roles) =>
  asyncHandler(async (req, res, next) => {
    if (!roles.includes(req.user.role)) {
    
      res.status(403).json({ errors: [new Error("you are not allowed to access this route")]});
    }
    next();
  });




// @desc     Logout
// @route   GET /api/auth/logout
// @access  User logged
exports.logout = asyncHandler(async (req, res, next) => {
  // 1) get user based on email
  const user = await userModel.findOne({ username: req.body.username });

  if (!user) {

      res.status(404).json({ errors: [new Error(`There is no user with this name ${req.body.username}`)]});

  }else{  
        user.active=false;
        await user.save();
        //respondemos sin el token
        res.status(200).json({ data: user });
  }
});
