const Setting = require('../models/Setting');

// @desc    Get all settings
// @route   GET /api/settings
// @access  Private (Admin/Guard)
exports.getSettings = async (req, res) => {
  try {
    const settings = await Setting.find();
    const settingsMap = {};
    settings.forEach(s => settingsMap[s.key] = s.value);
    
    // Default if not found
    if (!settingsMap['lateReturnTime']) {
      settingsMap['lateReturnTime'] = '23:00';
    }
    res.json(settingsMap);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update a setting
// @route   PUT /api/settings
// @access  Private (Admin)
exports.updateSetting = async (req, res) => {
  try {
    const { key, value } = req.body;
    let setting = await Setting.findOne({ key });
    if (setting) {
      setting.value = value;
      await setting.save();
    } else {
      setting = new Setting({ key, value });
      await setting.save();
    }
    res.json(setting);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
