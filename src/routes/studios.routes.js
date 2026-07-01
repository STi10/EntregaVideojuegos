const express = require('express');
const router = express.Router();
const controller = require('../controllers/studios.controller');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const asyncHandler = require('../middleware/asyncHandler');
const { studioSchema } = require('../schemas/studio.schema');

// --- Rutas públicas (GET) ---
router.get('/', asyncHandler(controller.getAll));
router.get('/:id', asyncHandler(controller.getById));
router.get('/:id/games', asyncHandler(controller.getGames));

// --- Rutas protegidas (requieren Bearer Token) ---
router.post('/', auth, validate(studioSchema), asyncHandler(controller.create));
router.put('/:id', auth, validate(studioSchema), asyncHandler(controller.update));
router.delete('/:id', auth, asyncHandler(controller.remove));

module.exports = router;
