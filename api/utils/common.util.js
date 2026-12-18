import { StatusCodes } from 'http-status-codes';

// Schema validator : compares what is send and the schema of the compared class.

export function checkBody(schema, body, res, next) {
    const validation = schema.validate(body);
    if (validation.error) {
        res.status(StatusCodes.BAD_REQUEST).send(validation.error);
        return;
    }
    next();
}