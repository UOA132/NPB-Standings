const { dbRun, dbGet, dbAll } = require('../models/database');

// 予想を保存
exports.savePrediction = async (req, res) => {
  try {
    const { season, centralTeams, pacificTeams } = req.body;
    const userId = req.user.userId;

    // 既存の予想をis_latest = 0に更新
    await dbRun(
      'UPDATE predictions SET is_latest = 0 WHERE user_id = ? AND season = ?',
      [userId, season]
    );

    // 新しい予想を作成
    const predictionResult = await dbRun(
      'INSERT INTO predictions (user_id, season, is_latest) VALUES (?, ?, 1)',
      [userId, season]
    );

    const predictionId = predictionResult.id;

    // セ・リーグの予想詳細を保存
    for (const team of centralTeams) {
      await dbRun(
        'INSERT INTO prediction_details (prediction_id, team_id, league, rank) VALUES (?, ?, ?, ?)',
        [predictionId, team.id, 'central', team.rank]
      );
    }

    // パ・リーグの予想詳細を保存
    for (const team of pacificTeams) {
      await dbRun(
        'INSERT INTO prediction_details (prediction_id, team_id, league, rank) VALUES (?, ?, ?, ?)',
        [predictionId, team.id, 'pacific', team.rank]
      );
    }

    res.status(201).json({
      message: '予想を保存しました',
      predictionId
    });
  } catch (error) {
    console.error('予想保存エラー:', error);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
};

// 最新の予想を取得
exports.getLatestPrediction = async (req, res) => {
  try {
    const userId = req.user.userId;
    const season = req.query.season || 2025;

    // 最新の予想を取得
    const prediction = await dbGet(
      'SELECT * FROM predictions WHERE user_id = ? AND season = ? AND is_latest = 1',
      [userId, season]
    );

    if (!prediction) {
      return res.json({ prediction: null });
    }

    // 予想詳細を取得
    const details = await dbAll(
      `SELECT pd.*, t.name, t.short_name, t.color, t.logo 
       FROM prediction_details pd
       JOIN teams t ON pd.team_id = t.id
       WHERE pd.prediction_id = ?
       ORDER BY pd.league, pd.rank`,
      [prediction.id]
    );

    // セ・リーグとパ・リーグに分ける
    const centralTeams = details
      .filter(d => d.league === 'central')
      .map(d => ({
        id: d.team_id,
        name: d.name,
        shortName: d.short_name,
        color: d.color,
        logo: d.logo,
        rank: d.rank
      }));

    const pacificTeams = details
      .filter(d => d.league === 'pacific')
      .map(d => ({
        id: d.team_id,
        name: d.name,
        shortName: d.short_name,
        color: d.color,
        logo: d.logo,
        rank: d.rank
      }));

    res.json({
      prediction: {
        id: prediction.id,
        season: prediction.season,
        predictionDate: prediction.prediction_date,
        centralTeams,
        pacificTeams
      }
    });
  } catch (error) {
    console.error('予想取得エラー:', error);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
};

// 予想履歴を取得
exports.getPredictionHistory = async (req, res) => {
  try {
    const userId = req.user.userId;
    const season = req.query.season || 2025;

    const predictions = await dbAll(
      'SELECT * FROM predictions WHERE user_id = ? AND season = ? ORDER BY prediction_date DESC LIMIT 10',
      [userId, season]
    );

    const history = [];

    for (const prediction of predictions) {
      const details = await dbAll(
        `SELECT pd.*, t.short_name 
         FROM prediction_details pd
         JOIN teams t ON pd.team_id = t.id
         WHERE pd.prediction_id = ?
         ORDER BY pd.league, pd.rank`,
        [prediction.id]
      );

      history.push({
        id: prediction.id,
        predictionDate: prediction.prediction_date,
        isLatest: prediction.is_latest === 1,
        details
      });
    }

    res.json({ history });
  } catch (error) {
    console.error('履歴取得エラー:', error);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
};