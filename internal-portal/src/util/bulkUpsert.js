const bulkUpsert = async (Model, data, uniqueFields) => {
    if (!data.length) return;

    const fields = Array.isArray(uniqueFields)
        ? uniqueFields
        : [uniqueFields];

    await Model.bulkWrite(
        data.map((item) => {
            const filter = {};

            fields.forEach((field) => {
                filter[field] = item[field];
            });

            return {
                updateOne: {
                    filter,
                    update: {
                        $set: item,
                    },
                    upsert: true,
                },
            };
        })
    );

    if (fields.length === 1) {
        await Model.deleteMany({
            [fields[0]]: {
                $nin: data.map((item) => item[fields[0]]),
            },
        });
    }
};

module.exports = bulkUpsert;