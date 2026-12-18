import Joi from "joi";
import { checkBody } from "../utils/common.util.js";

// Check body content format and requirements for List creation
// Use utils checkBody to validate content


export function validateListCreation(req, res, next) {
    const createListSchema = Joi.object({
        title: Joi.string().required(),
    position: Joi.number().required()
    });
    checkBody(createListSchema, req.body, res, next);
}

// Check body content format and requirements for List update
// Use utils checkBody to validate content

export function validateListUpdate(req, res, next) {
    const updateListSchema = Joi.object({
        title: Joi.string(),
        position: Joi.number()
    });
    checkBody(updateListSchema, req.body, res, next);
}