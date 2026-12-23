import { Router } from 'express';
import { body } from 'express-validator';
import { adminOnly, studentOnly } from '../middleware/auth.js';
import { uploadSingle } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { adminClasses, cancelClass, createClass, deleteClass, publicClasses, rescheduleClass, studentClasses, updateClass } from '../controllers/classController.js';

const router = Router();
const classRules = (required) => {
  const fields = [
    ['title', 3, 140], ['description', 10, 2000], ['instructor', 2, 100]
  ];
  const rules = [];
  for (const [field, min, max] of fields) {
    rules.push(body(field).if(body(field).exists()).trim().isLength({ min, max }).withMessage(`${field[0].toUpperCase() + field.slice(1)} must be ${min}–${max} characters.`));
  }
  rules.push(
    body('course').if(body('course').exists()).isMongoId().withMessage('Please select a valid course.'),
    body('date').if(body('date').exists()).matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Date must use YYYY-MM-DD format.'),
    body('startTime').if(body('startTime').exists()).matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage('Start time must use HH:MM (24-hour) format.'),
    body('endTime').if(body('endTime').exists()).matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage('End time must use HH:MM (24-hour) format.'),
    body('mode').if(body('mode').exists()).isIn(['ONLINE', 'OFFLINE']).withMessage('Mode must be ONLINE or OFFLINE.'),
    body('description').trim().isLength({ max: 2000 }).withMessage('Description is too long.')
  );
  if (required) rules.push(
    body('title').exists({ values: 'null' }).withMessage('Class title is required.'),
    body('course').exists({ values: 'null' }).withMessage('Course is required.'),
    body('description').exists({ values: 'null' }).withMessage('Class description is required.'),
    body('date').exists({ values: 'null' }).withMessage('Class date is required.'),
    body('startTime').exists({ values: 'null' }).withMessage('Start time is required.'),
    body('endTime').exists({ values: 'null' }).withMessage('End time is required.'),
    body('mode').exists({ values: 'null' }).withMessage('Class mode is required.'),
    body('instructor').exists({ values: 'null' }).withMessage('Instructor name is required.')
  );
  return rules;
};

router.get('/', publicClasses);
router.get('/admin/all', adminOnly, adminClasses);
router.get('/student/my', studentOnly, studentClasses);
router.post('/', adminOnly, uploadSingle('image'), classRules(true), validate, createClass);
router.put('/:id', adminOnly, uploadSingle('image'), classRules(false), validate, updateClass);
router.patch('/:id/reschedule', adminOnly, [
  body('date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Date must use YYYY-MM-DD format.'),
  body('startTime').matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage('Start time must use HH:MM format.'),
  body('endTime').matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage('End time must use HH:MM format.'),
  body('note').optional().trim().isLength({ max: 300 }).withMessage('Note is too long.')
], validate, rescheduleClass);
router.patch('/:id/cancel', adminOnly, [body('reason').trim().isLength({ min: 3, max: 500 }).withMessage('Please provide a cancellation reason (3–500 characters).')], validate, cancelClass);
router.delete('/:id', adminOnly, deleteClass);
export default router;
