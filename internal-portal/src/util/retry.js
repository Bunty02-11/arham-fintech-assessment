const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const retry = async (
    operation,
    {
        retries = Number(process.env.MAX_RETRIES),
        delay = Number(process.env.POLL_INTERVAL),
        factor = 2,
    } = {}
) => {
    let currentDelay = delay;

    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            return await operation();
        } catch (error) {
            console.log(
                `Attempt ${attempt}/${retries} failed: ${error.message}`
            );

            if (attempt === retries) {
                console.log("All retry attempts exhausted.");
                throw error;
            }

            console.log(
                `Retrying in ${currentDelay / 1000} seconds...`
            );

            await sleep(currentDelay);

            currentDelay *= factor;
        }
    }
};

module.exports = retry;