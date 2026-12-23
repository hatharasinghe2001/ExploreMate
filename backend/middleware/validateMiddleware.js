import { validationResult } from 'express-validator';

// Returns 400 with the first validation message if any rule failed.
export function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const list = errors.array();
    return res.status(400).json({ message: list[0].msg, errors: list });
  }
  return next();
}
