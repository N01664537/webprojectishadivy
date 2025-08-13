const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
    restaurant_id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    borough: String,
    cuisine: String,
    address: {
        building: String,
        street: String,
        zipcode: String,
        coord: [Number]
    }
}, { collection: 'restaurants' }); // use plural collection name

module.exports = mongoose.model('Restaurant', restaurantSchema);
