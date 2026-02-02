import apiClient from './client';

// 予想を保存
export const savePrediction = async (season, centralTeams, pacificTeams) => {
  const response = await apiClient.post('/predictions', {
    season,
    centralTeams,
    pacificTeams
  });
  return response.data;
};

// 最新の予想を取得
export const getLatestPrediction = async (season = 2025) => {
  const response = await apiClient.get(`/predictions/latest?season=${season}`);
  return response.data;
};

// 予想履歴を取得
export const getPredictionHistory = async (season = 2025) => {
  const response = await apiClient.get(`/predictions/history?season=${season}`);
  return response.data;
};