const {
    getActivitiesByUserId,
    getActivityById,
    createActivity,
    deleteActivity,
    updateActivity
  } = require("../services/ActivityService");

  const {
    createActivityValidator,
    updateActivityValidator,
    deleteActivityValidator
  } = require("../utils/validators/ActivityValidator");

/* Carga las funciones protect, soloPropietario de AuthService */
  const { protect, soloPropietario } = require("../services/AuthService");

  router = require("express").Router();

/* Añadir protect, soloPropietario en las rutas */
/* DanielGarciaMiyares 20/12/2026 */
  router.get("/getAll/:userId", protect, soloPropietario, getActivitiesByUserId);
  router.get("/getActivity/:activityId",protect, getActivityById);
  router.post("/addActivity/:userId", protect, soloPropietario, createActivityValidator,createActivity);
  router.delete("/deleteActivity/userId/:userId/activityId/:activityId", protect, soloPropietario, deleteActivityValidator, deleteActivity);

/* Quitar la comilla sobrante en /:activityId'" */
/* DanielGarciaMiyares 20/12/2026 */
  router.put("/updateactivity/activityId/:activityId", protect, updateActivityValidator, updateActivity); 
  module.exports = router;