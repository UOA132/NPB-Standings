const express = require('express');
const router = express.Router();
const predictionController = require('../controllers/predictionController');
const { authenticateToken } = require('../middleware/auth');

// すべてのルートで認証が必要
router.use(authenticateToken);

// 予想を保存
router.post('/', predictionController.savePrediction);

// 最新の予想を取得
router.get('/latest', predictionController.getLatestPrediction);

// 予想履歴を取得
router.get('/history', predictionController.getPredictionHistory);

module.exports = router;