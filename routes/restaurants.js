const express = require('express');
const { query, param, body, validationResult } = require('express-validator');
const db = require('../lib/db');

const router = express.Router();

/**
 * Helper: send 400 for validation errors
 */
function handleValidation(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
}

/**
 * POST /api/restaurants
 * 201 on success; 500 on server error
 */
router.post(
  '/restaurants',
  body().isObject().withMessage('JSON body required'),
  async (req, res) => {
    const maybe = handleValidation(req, res);
    if (maybe) return maybe;

    try {
      const created = await db.addNewRestaurant(req.body);
      return res.status(201).json(created);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Server error' });
    }
  }
);

/**
 * GET /api/restaurants?page=1&perPage=5&borough=Bronx
 * 400 on bad params; 500 on server error
 */
router.get(
  '/restaurants',
  query('page').exists().toInt().isInt({ min: 1 }).withMessage('page must be a positive integer'),
  query('perPage').exists().toInt().isInt({ min: 1 }).withMessage('perPage must be a positive integer'),
  query('borough').optional().isString().withMessage('borough must be a string'),
  async (req, res) => {
    const maybe = handleValidation(req, res);
    if (maybe) return maybe;

    try {
      const { page, perPage, borough } = req.query;
      const data = await db.getAllRestaurants(Number(page), Number(perPage), borough || undefined);
      return res.json(data);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Server error' });
    }
  }
);

/**
 * GET /api/restaurants/:id
 * 404 if not found; 500 on server error
 */
router.get(
  '/restaurants/:id',
  param('id').isString().withMessage('id must be a string'),
  async (req, res) => {
    const maybe = handleValidation(req, res);
    if (maybe) return maybe;

    try {
      const doc = await db.getRestaurantById(req.params.id);
      if (!doc) return res.status(404).json({ error: 'Not found' });
      return res.json(doc);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Server error' });
    }
  }
);

/**
 * PUT /api/restaurants/:id
 * Overwrite semantics; 204 on success; 404 if not found
 */
router.put(
  '/restaurants/:id',
  param('id').isString().withMessage('id must be a string'),
  body().isObject().withMessage('JSON body required'),
  async (req, res) => {
    const maybe = handleValidation(req, res);
    if (maybe) return maybe;

    try {
      const modifiedCount = await db.updateRestaurantById(req.body, req.params.id);
      if (modifiedCount === 0) return res.status(404).json({ error: 'Not found' });
      return res.status(204).send();
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Server error' });
    }
  }
);

/**
 * DELETE /api/restaurants/:id
 * 204 on success; 404 if not found
 */
router.delete(
  '/restaurants/:id',
  param('id').isString().withMessage('id must be a string'),
  async (req, res) => {
    const maybe = handleValidation(req, res);
    if (maybe) return maybe;

    try {
      const deleted = await db.deleteRestaurantById(req.params.id);
      if (deleted === 0) return res.status(404).json({ error: 'Not found' });
      return res.status(204).send();
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Server error' });
    }
  }
);

module.exports = router;
