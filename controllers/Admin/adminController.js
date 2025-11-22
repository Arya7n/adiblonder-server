// controllers/adminController.js
const jwt = require('jsonwebtoken');
const config = require('../../config/app');
const Admin = require('../../models/Admin/Admin');
const bcrypt = require('bcryptjs');

const generateToken = (payload) => {
  if (!config.JWT_SECRET) {
    throw new Error('Missing JWT_SECRET in environment variables');
  }
  return jwt.sign(payload, config.JWT_SECRET, { expiresIn : config.expiresIn || "7d" });
};

// Register Admin
exports.registerAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if email is already used
    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({ message: 'Email already in use' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password,  10);

    // Create new admin
    const newAdmin = new Admin({
      name,
      email,
      password: hashedPassword,
    });

    await newAdmin.save();

    res.status(201).json({ message: 'Admin registered successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Login Admin
exports.loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(400).json({ message: 'Invalid email' });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid password' });
    }
    const token = generateToken({ id : admin?._id, email : admin?.email })

    admin.token = token;
    await admin.save()

    // If valid, return basic info
    res.status(200).json({
      status:true,
      code:200,
      token,
      message: 'Login successful',
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Logout Admin
exports.logoutAdmin= async(req,res)=>{
  try{
    const admin = await Admin.findById(req.admin._id)
    admin.token = null;
    await admin.save()

    return res.status(200).json({ status : true, message: 'Logout successful' })
  }catch(error){
    res.status(500).json({ 
      status : false,
      message: 'Server error', 
    });
  }
}

// Admin password
exports.changePassword = async(req,res)=>{
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) 
    return res.status(400).json({ status: false, message: 'Both current password and new password are required.'});
  
  try{
    const admin = await Admin.findById(req.admin._id)
    const isMatch = await bcrypt.compare(currentPassword, admin.password)
    if(!isMatch) return res.status(400).json({  status: false, message: 'Current password is incorrect.'});
    const hashedPassword = await bcrypt.hash(newPassword,  10);
    admin.password = hashedPassword
    await admin.save()

    return res.status(200).json({
        status: true,
        message: 'Password changed successfully.'
    });

  }catch(error){
    res.status(500).json({ 
      status : false,
      message: 'Server error', 
      error: error.message 
    });
  }
}

// Middelware for authenticate
exports.authenticateAdmin = async(req,res,next)=>{
  try{
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ status : true, message: 'No token provided, authorization denied' });
    }

    const token = authHeader.split(' ')[1]
    
    const decoded = jwt.verify(token, config.JWT_SECRET)
    const admin = await Admin.findOne({_id : decoded.id, token })
    if(!admin) return res.status(401).json({ message: 'Admin not found, authorization denied' });
    req.admin = admin

    next();

  }catch(error){
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ status: false, message: 'Token expired, please login again' });
    }
    res.status(500).json({ 
      status : false,
      message: 'Server error', 
      error: error.message 
    });
  }
}

exports.adminAuthentication = async(req,res)=>{
  try{
    const { admin } = req
    if (!admin) {
      return res.status(401).json({
        status: false,
        code: 401,
        message: 'Unauthorized: Admin authentication failed',
      });
    }

    res.status(200).json({
      status: true,
      code: 200,
      message: 'Admin authenticated successfully',
      data : {
        name : admin.name,
        email : admin.email
      },
    });
  }catch(error){
    res.status(500).json({ message: 'Server error', error: error.message });
  }
}