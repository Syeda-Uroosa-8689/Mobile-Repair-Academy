import { Router } from 'express';
import { body } from 'express-validator';
import { adminOnly, optionalProtect } from '../middleware/auth.js';
import { uploadSingle } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { createCourse, deleteCourse, getCourse, listCourses, updateCourse } from '../controllers/courseController.js';

const router = Router();
const rules = (required) => {
  const opt = { values: 'undefined' };
  return [
    body('title').if(body('title').exists()).trim().isLength({ min: 3, max: 140 }).withMessage('Course title must be 3–140 characters.'),
    body('description').if(body('description').exists()).trim().isLength({ min: 20, max: 3000 }).withMessage('Description must be 20–3000 characters.'),
    body('duration').if(body('duration').exists()).trim().isLength({ min: 2, max: 60 }).withMessage('Duration must be 2–60 characters.'),
    body('fees').if(body('fees').exists()).isFloat({ min: 0, max: 10000000 }).withMessage('Fees must be a valid non-negative amount.'),
    body('level').if(body('level').exists()).isIn(['Beginner', 'Intermediate', 'Advanced']).withMessage('Invalid course level.'),
    ...(required ? [
      body('title').exists({ values: 'null' }).withMessage('Course title is required.'),
      body('description').exists({ values: 'null' }).withMessage('Course description is required.'),
      body('duration').exists({ values: 'null' }).withMessage('Course duration is required.'),
      body('fees').exists({ values: 'null' }).withMessage('Course fees are required.')
    ] : [])
  ];
};

router.get('/', optionalProtect, listCourses);
router.get('/:id', optionalProtect, getCourse);
router.post('/', adminOnly, uploadSingle('image'), rules(true), validate, createCourse);
router.put('/:id', adminOnly, uploadSingle('image'), rules(false), validate, updateCourse);
router.delete('/:id', adminOnly, deleteCourse);

export default router;
