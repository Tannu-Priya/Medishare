import { body, validationResult } from 'express-validator';

export const sendTransferValidators = [
  body('toStoreId').notEmpty().withMessage('toStoreId is required'),
  body('medicineId').notEmpty().withMessage('medicineId is required'),
  body('quantity').isInt({ gt: 0 }).withMessage('quantity must be a positive integer'),
  body('isEmergency').optional().isBoolean().withMessage('isEmergency must be boolean'),
  body('radiusMeters').optional().isInt({ gt: 0 }).withMessage('radiusMeters must be a positive integer'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Validation error', errors: errors.array() });
    next();
  },
];

export const processTransferValidators = [
  body('status').isIn(['Accepted', 'Rejected']).withMessage('status must be Accepted or Rejected'),
  body('note').optional().isString().withMessage('note must be a string'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Validation error', errors: errors.array() });
    next();
  },
];

export const ensureCanProcessRequests = (req, res, next) => {
  const allowed = ['Pharmacy', 'Hospital', 'NGO', 'Admin'];
  if (!req.user || !allowed.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'Insufficient role to process requests', error: { code: 'FORBIDDEN' } });
  }
  next();
};

// Auth validators
// (express-validator already imported at top)

export const registerValidators = [
  body('name').notEmpty().withMessage('name is required'),
  body('email').isEmail().withMessage('valid email required'),
  body('password').isLength({ min: 6 }).withMessage('password min 6 chars'),
  body('role').optional().isIn(['Admin','Pharmacy','Hospital','NGO','Wholesaler']).withMessage('invalid role'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Validation error', errors: errors.array() });
    next();
  }
];

export const loginValidators = [
  body('email').isEmail().withMessage('valid email required'),
  body('password').notEmpty().withMessage('password required'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Validation error', errors: errors.array() });
    next();
  }
];

// Medicine validators
export const addMedicineValidators = [
  body('name').notEmpty().withMessage('name required'),
  body('batchId').notEmpty().withMessage('batchId required'),
  body('expiryDate').notEmpty().withMessage('expiryDate required'),
  body('quantity').isInt({ min: 0 }).withMessage('quantity non-negative integer'),
  body('price').isFloat({ min: 0 }).withMessage('price non-negative'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Validation error', errors: errors.array() });
    next();
  }
];

export const updateMedicineValidators = [
  body('name').optional().isString(),
  body('expiryDate').optional().isString(),
  body('quantity').optional().isInt({ min: 0 }),
  body('price').optional().isFloat({ min: 0 }),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Validation error', errors: errors.array() });
    next();
  }
];
