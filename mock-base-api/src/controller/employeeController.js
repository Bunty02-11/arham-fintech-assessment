const Employees = require("../models/Employee");

const getEmployees = async (req, res) => {
    try{
        const employees = await Employees.find();
        res.status(200).json({
            success: true,
            count: employees.length,
            data: employees
        })
    } catch (err){
        res.status(500).json({
            success: false,
            message: err.message
        })
    }
}

const getEmployeesById = async (req , res) => {
    try{
        const { id } = req.params;
        const employee = await Employees.findById(id);
        res.status(200).json({
            success: true,
            data: employee
        })
    } catch (err){
        res.status(500).json({
            success: false,
            message: err.message
        })
    }
}

module.exports = {
    getEmployees,
    getEmployeesById
}