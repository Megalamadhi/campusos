const Skill = require('../models/Skill');
const SessionRequest = require('../models/SessionRequest');
const User = require('../models/User');

// GET /api/skills - get all skills (browse page)
const getAllSkills = async (req, res) => {
  try {
    const { type, category } = req.query;
    let filter = { isActive: true };
    
    if (type) filter.type = type;
    if (category) filter.category = category;

    const skills = await Skill.find(filter)
      .populate('user', 'name department year credits')
      .sort({ createdAt: -1 });

    res.json(skills);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching skills' });
  }
};

// GET /api/skills/my - get logged in user's skills
const getMySkills = async (req, res) => {
  try {
    const skills = await Skill.find({ user: req.user._id });
    res.json(skills);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching your skills' });
  }
};

// POST /api/skills - add a new skill
const addSkill = async (req, res) => {
  try {
    const { title, description, category, type, creditsPerSession } = req.body;

    const skill = await Skill.create({
      user: req.user._id,
      title,
      description,
      category,
      type,
      creditsPerSession: creditsPerSession || 2
    });

    res.status(201).json(skill);
  } catch (error) {
    res.status(500).json({ message: 'Error adding skill', error: error.message });
  }
};

// DELETE /api/skills/:id
const deleteSkill = async (req, res) => {
  try {
    const skill = await Skill.findById(req.params.id);

    if (!skill) return res.status(404).json({ message: 'Skill not found' });

    if (skill.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not your skill' });
    }

    await skill.deleteOne();
    res.json({ message: 'Skill removed' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting skill' });
  }
};

// POST /api/skills/request - request a session
const requestSession = async (req, res) => {
  try {
    const { skillId, message } = req.body;

    const skill = await Skill.findById(skillId).populate('user');
    if (!skill) return res.status(404).json({ message: 'Skill not found' });

    // can't request from yourself
    if (skill.user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "Can't request from yourself" });
    }

    // check if requester has enough credits
    const requester = await User.findById(req.user._id);
    if (requester.credits < skill.creditsPerSession) {
      return res.status(400).json({ message: 'Not enough credits' });
    }

    const session = await SessionRequest.create({
      requester: req.user._id,
      teacher: skill.user._id,
      skill: skillId,
      message,
      creditsUsed: skill.creditsPerSession
    });

    await session.populate(['requester', 'teacher', 'skill']);
    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({ message: 'Error requesting session', error: error.message });
  }
};

// GET /api/skills/sessions - get all sessions for logged in user
const getMySessions = async (req, res) => {
  try {
    // sessions where I'm the requester or the teacher
    const sessions = await SessionRequest.find({
      $or: [{ requester: req.user._id }, { teacher: req.user._id }]
    })
      .populate('requester', 'name department')
      .populate('teacher', 'name department')
      .populate('skill', 'title category creditsPerSession')
      .sort({ createdAt: -1 });

    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching sessions' });
  }
};

// PUT /api/skills/sessions/:id - accept or reject a session
const updateSessionStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const session = await SessionRequest.findById(req.params.id);

    if (!session) return res.status(404).json({ message: 'Session not found' });

    // only teacher can accept/reject
    if (session.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    session.status = status;
    await session.save();

    // if accepted, deduct credits from requester and add to teacher
    if (status === 'accepted') {
      await User.findByIdAndUpdate(session.requester, {
        $inc: { credits: -session.creditsUsed }
      });
      await User.findByIdAndUpdate(session.teacher, {
        $inc: { credits: session.creditsUsed }
      });
    }

    res.json(session);
  } catch (error) {
    res.status(500).json({ message: 'Error updating session', error: error.message });
  }
};

// POST /api/skills/sessions/:id/rate - rate a completed session
const rateSession = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const session = await SessionRequest.findById(req.params.id);

    if (!session) return res.status(404).json({ message: 'Session not found' });
    if (session.requester.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only requester can rate' });
    }
    if (session.status !== 'accepted') {
      return res.status(400).json({ message: 'Session not completed yet' });
    }

    session.rating = rating;
    session.ratingComment = comment || '';
    session.status = 'completed';
    await session.save();

    res.json({ message: 'Rating submitted', session });
  } catch (error) {
    res.status(500).json({ message: 'Error rating session' });
  }
};

module.exports = {
  getAllSkills, getMySkills, addSkill, deleteSkill,
  requestSession, getMySessions, updateSessionStatus, rateSession
};
