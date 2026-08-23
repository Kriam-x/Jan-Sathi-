import { Router } from "express";
import {
  requestOtp,
  verifyOtp,
  firebaseLogin,
  logout,
  selectDistrict,
  getMe
} from "../controllers/auth.controller.js";
import {
  requestOtpValidator,
  verifyOtpValidator,
  selectDistrictValidator
} from "../validators/auth.validators.js";
import { validate } from "../middlewares/validate.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { validateDeviceBinding } from "../middlewares/deviceBinding.middleware.js";

const router = Router();

router.post("/request-otp", requestOtpValidator, validate, requestOtp);
router.post("/verify-otp", verifyOtpValidator, validate, verifyOtp);
router.post("/firebase-login", firebaseLogin);
router.post("/logout", verifyJWT, logout);
router.post("/select-district", verifyJWT, selectDistrictValidator, validate, selectDistrict);
router.post("/me/district", verifyJWT, selectDistrict);
router.get("/me", verifyJWT, getMe);

export default router;
