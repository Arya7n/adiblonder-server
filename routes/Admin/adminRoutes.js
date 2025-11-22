const express = require('express');
const router = express.Router();
const adminController = require('../../controllers/Admin/adminController');
const userManagementController = require('../../controllers/Admin/userManagementController');

const { getPrompts, createPrompt, getPrompt, deletePrompt, editPrompt, totalPrompt } = require('../../controllers/promptController');
const { sendAdminMessageToUser } = require('../../controllers/Admin/adminMessageController');

router.post('/register', adminController.registerAdmin);
router.post('/login', adminController.loginAdmin);

router.post('/change-password', adminController.changePassword);

router.post('/logout',adminController.authenticateAdmin, adminController.logoutAdmin);

router.get('/authenticate', adminController.authenticateAdmin, adminController.adminAuthentication);

// User management routes
router.get('/users',adminController.authenticateAdmin, userManagementController.getAllUsers);
router.post('/users/store', adminController.authenticateAdmin, userManagementController.addUser);
router.get('/users/:id',adminController.authenticateAdmin, userManagementController.getUser);
router.put('/users/:id/update',adminController.authenticateAdmin, userManagementController.updateUser);
router.delete('/users/:id/delete',adminController.authenticateAdmin, userManagementController.deleteUser);
router.get('/total/user',adminController.authenticateAdmin,  userManagementController.getTotalUsersCount);

// User Chat Routes
router.get('/chat/:userId', adminController.authenticateAdmin, userManagementController?.getUserChats)
router.post('/chat/:userId', adminController.authenticateAdmin, sendAdminMessageToUser)



//Admin Prompt Route

router.get('/prompts',adminController.authenticateAdmin, getPrompts);
router.post('/prompts/add', adminController.authenticateAdmin, createPrompt);
router.get('/prompts/:id',adminController.authenticateAdmin, getPrompt);
router.put('/prompts/:id/update',adminController.authenticateAdmin, editPrompt);
router.delete('/prompts/:id/delete',adminController.authenticateAdmin, deletePrompt);
router.get('/total/prompt',adminController.authenticateAdmin,totalPrompt );

// Token And cost
router.get('/token-usage',adminController.authenticateAdmin,userManagementController.getChatTokens );

module.exports = router;