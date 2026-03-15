const express = require('express');
const router = express.Router();
const {
  getAllSkills, getMySkills, addSkill, deleteSkill,
  requestSession, getMySessions, updateSessionStatus, rateSession
} = require('../controllers/skillController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getAllSkills);
router.get('/my', protect, getMySkills);
router.post('/', protect, addSkill);
router.delete('/:id', protect, deleteSkill);

router.post('/request', protect, requestSession);
router.get('/sessions', protect, getMySessions);
router.put('/sessions/:id', protect, updateSessionStatus);
router.post('/sessions/:id/rate', protect, rateSession);

module.exports = router;
