const mongoose = require('mongoose');
const Restaurant = require('../models/restaurant'); // your Mongoose model
require('dotenv').config();
const config = require('../config/database');

const db = {
    initialize: async (url) => {
        try {
            await mongoose.connect(url, { useNewUrlParser: true, useUnifiedTopology: true });
            console.log("MongoDB connected successfully");
        } catch (err) {
            console.error("DB connection error: ", err);
            throw err;
        }
    },

    getAllRestaurants: async (page, perPage, borough) => {
        const query = borough ? { borough } : {};
        return await Restaurant.find(query)
            .sort({ restaurant_id: 1 })
            .skip((page - 1) * perPage)
            .limit(perPage)
            .lean();
    },

    getRestaurantById: async (id) => {
        return await Restaurant.findById(id).lean();
    },

    addNewRestaurant: async (data) => {
        const restaurant = new Restaurant(data);
        return await restaurant.save();
    },

    updateRestaurantById: async (id, data) => {
        return await Restaurant.findByIdAndUpdate(id, data, { new: true });
    },

    deleteRestaurantById: async (id) => {
        return await Restaurant.findByIdAndDelete(id);
    }
};

module.exports = db;
