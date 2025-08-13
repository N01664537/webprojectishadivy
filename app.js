const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const db = require('./db/restaurantDB');
const restaurantRoutes = require('./routes/restaurantRoutes');
const userRoutes = require('./routes/userRoutes');
const config = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Handlebars
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

// Initialize DB
db.initialize(config.url)
    .then(() => {
        console.log("MongoDB connected");

        // Routes
        app.use('/api/restaurants', restaurantRoutes);
        app.use('/users', userRoutes);

        // Form UI
        app.get('/restaurants/form', (req, res) => {
            res.render('restaurantForm');
        });

        app.post('/restaurants/form', async (req, res) => {
            try {
                const { page, perPage, borough } = req.body;
                const restaurants = await db.getAllRestaurants(parseInt(page), parseInt(perPage), borough);
                res.render('restaurantList', { restaurants });
            } catch (err) {
                res.send('Error: ' + err.message);
            }
        });

        app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
    })
    .catch(err => console.error("DB connection failed:", err));
