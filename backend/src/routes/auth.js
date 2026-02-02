const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

// ユーザー登録
router.post('/register', authController.register);

// ログイン
router.post('/login', authController.login);

// 現在のユーザー情報取得（認証必要）
router.get('/me', authenticateToken, authController.getCurrentUser);

module.exports = router;