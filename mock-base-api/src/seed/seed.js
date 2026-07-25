require("dotenv").config();

const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");

const connectDB = require("../config/db");

const Client = require("../models/Client");
const Employee = require("../models/Employee");
const Mapping = require("../models/Mapping");
const Trade = require("../models/Trade");

const stocks = [
  "TCS",
  "INFY",
  "RELIANCE",
  "HDFC",
  "SBIN",
  "ICICI",
  "ITC",
  "WIPRO",
];

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log("Connected");

    await Client.deleteMany({});
    await Employee.deleteMany({});
    await Mapping.deleteMany({});
    await Trade.deleteMany({});
    console.log("Old Data Deleted");

    const employees = [];
    for (let i = 1; i <= 20; i++) {
      employees.push({
        employeeId: 1000 + i,
        name: faker.person.fullName(),
        email: faker.internet.email(),
        designation: "Relationship Manager",
      });
    }
    await Employee.insertMany(employees);
    console.log("Employees Created");

    const clients = [];
    for (let i = 1; i <= 300; i++) {
      clients.push({
        clientId: 100000 + i,
        name: faker.person.fullName(),
        email: faker.internet.email(),
        phone: faker.string.numeric(10),
        pan: faker.string.alphanumeric(10).toUpperCase(),
        city: faker.location.city(),
      });
    }
    await Client.insertMany(clients);
    console.log("Clients Created");

    const mappings = [];
    clients.forEach((client) => {
      const employee =
        employees[Math.floor(Math.random() * employees.length)];
      mappings.push({
        employeeId: employee.employeeId,
        clientId: client.clientId,
      });
    });
    await Mapping.insertMany(mappings);
    console.log("Mappings Created");

    const trades = [];
    for (let i = 1; i <= 5000; i++) {
      const client = clients[Math.floor(Math.random() * clients.length)];
      const stock = stocks[Math.floor(Math.random() * stocks.length)];
      trades.push({
        tradeId: 900000 + i,
        clientId: client.clientId,
        stock,
        quantity: faker.number.int({ min: 1, max: 500 }),
        price: faker.number.int({ min: 100, max: 2500 }),
        brokerage: faker.number.int({ min: 20, max: 500 }),
        tradeDate: faker.date.recent({ days: 90 }),
      });
    }
    await Trade.insertMany(trades);
    console.log("Trades Created");

    console.log("Seeding completed successfully");
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDatabase();
