import mongoose from 'mongoose';
import { AppError } from '../utils/AppError.js';

/**
 * Ensure all listed route parameters are valid MongoDB ObjectIds.
 */
export function validateObjectId(...paramNames) {
  return (req, _res, next) => {
    for (const name of paramNames) {
      const value = req.params[name];
      if (!mongoose.Types.ObjectId.isValid(value)) {
        return next(new AppError(`Invalid ${name} format`, 400));
      }
    }
    return next();
  };
}
