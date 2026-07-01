const express = require('express');
const router = express.Router();
const controller = require('../controllers/auth.controller');
const validate = require('../middleware/validate');
const asyncHandler = require('../middleware/asyncHandler');
const { registerSchema, loginSchema } = require('../schemas/auth.schema');

// Ambos endpoints son públicos.
router.post('/register', validate(registerSchema), asyncHandler(controller.register));
router.post('/login', validate(loginSchema), asyncHandler(controller.login));

module.exports = router;
