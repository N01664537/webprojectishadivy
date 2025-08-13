const express = require('express');
const router = express.Router();
const db = require('../db/restaurantDB');
const { body, query, param, validationResult } = require('express-validator');

// Add a new restaurant
router.post('/',
    body('restaurant_id').notEmpty(),
    body('name').notEmpty(),
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
        try {
            const restaurant = await db.addNewRestaurant(req.body);
            res.status(201).json(restaurant);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }
);

// Get all restaurants with paging and optional borough filter
router.get('/',
    query('page').isInt({ min: 1 }).optional(),
    query('perPage').isInt({ min: 1 }).optional(),
    async (req, res) => {
        const page = parseInt(req.query.page) || 1;
        const perPage = parseInt(req.query.perPage) || 5;
        const borough = req.query.borough;
        try {
            const restaurants = await db.getAllRestaurants(page, perPage, borough);
            res.json(restaurants);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }
);

// Get restaurant by ID
router.get('/:id', async (req, res) => {
    try {
        const restaurant = await db.getRestaurantById(req.params.id);
        if (!restaurant) return res.status(404).json({ message: "Not found" });
        res.json(restaurant);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update restaurant by ID
router.put('/:id', async (req, res) => {
    try {
        const restaurant = await db.updateRestaurantById(req.body, req.params.id);
        if (!restaurant) return res.status(404).json({ message: "Not found" });
        res.json({ message: "Updated successfully", restaurant });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete restaurant by ID
router.delete('/:id', async (req, res) => {
    try {
        const restaurant = await db.deleteRestaurantById(req.params.id);
        if (!restaurant) return res.status(404).json({ message: "Not found" });
        res.status(204).send();
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
