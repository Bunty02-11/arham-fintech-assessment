const mongoose = require("mongoose");

const TradeSchema = new mongoose.Schema({
    tradeId: {
        type: Number,
        unique: true
    },
    clientId: Number,
    stock: String,
    quantity: Number,
    price: Number,
    brokerage: Number,
    tradeDate: Date
});

module.exports = mongoose.model("Trade", TradeSchema);