module.exports = () => {
    return Math.random() < Number(process.env.FAILURE_RATE);
};