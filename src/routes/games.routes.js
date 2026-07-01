const express = require('express');
const router = express.Router();
const controller = require('../controllers/games.controller');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const asyncHandler = require('../middleware/asyncHandler');
const { gameSchema } = require('../schemas/game.schema');

// --- Rutas públicas (GET) ---
router.get('/', asyncHandler(controller.getAll));
router.get('/:id', asyncHandler(controller.getById));

// --- Rutas protegidas (requieren Bearer Token) ---
router.post('/', auth, validate(gameSchema), asyncHandler(controller.create));
router.put('/:id', auth, validate(gameSchema), asyncHandler(controller.update));
router.delete('/:id', auth, asyncHandler(controller.remove));

module.exports = router;
