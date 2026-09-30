const User = require('../models/User');

/**
 * @route   GET /api/users/profile
 * @desc    Get current user profile
 * @access  Private (Requires JWT token)
 */
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.',
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve profile data.',
      error: error.message,
    });
  }
};

/**
 * @route   PUT /api/users/profile
 * @desc    Update current user profile (name, phone, education, skills, experience)
 * @access  Private (Requires JWT token)
 */
const updateProfile = async (req, res) => {
  try {
    const { name, phone, education, skills, experience } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    // Update fields if provided
    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (education !== undefined) user.education = education.trim();
    if (experience !== undefined) user.experience = experience.trim();

    if (skills !== undefined) {
      if (Array.isArray(skills)) {
        user.skills = skills.map((s) => s.trim()).filter(Boolean);
      } else if (typeof skills === 'string') {
        user.skills = skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      }
    }

    const updatedUser = await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully!',
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        education: updatedUser.education,
        skills: updatedUser.skills,
        experience: updatedUser.experience,
        resume: updatedUser.resume,
      },
    });
  } catch (error) {
    console.error('Error updating user profile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile.',
      error: error.message,
    });
  }
};

module.exports = {
  getProfile,
  updateProfile,
};
