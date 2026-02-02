function TeamCard({ team, rank, onMoveUp, onMoveDown, isFirst, isLast }) {
  return (
    <div 
      className="bg-white rounded-lg shadow-md p-4 mb-3 border-l-4 hover:shadow-lg transition-shadow"
      style={{ borderLeftColor: team.color }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="text-2xl font-bold text-gray-400 w-8">
            {rank}
          </div>
          <div className="text-3xl">
            {team.logo}
          </div>
          <div>
            <div className="font-bold text-lg">{team.shortName}</div>
            <div className="text-sm text-gray-500">{team.name}</div>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={onMoveUp}
            disabled={isFirst}
            className={`text-2xl ${
              isFirst 
                ? 'text-gray-300 cursor-not-allowed' 
                : 'text-gray-400 hover:text-gray-600 cursor-pointer'
            }`}
          >
            ⬆️
          </button>
          <button 
            onClick={onMoveDown}
            disabled={isLast}
            className={`text-2xl ${
              isLast 
                ? 'text-gray-300 cursor-not-allowed' 
                : 'text-gray-400 hover:text-gray-600 cursor-pointer'
            }`}
          >
            ⬇️
          </button>
        </div>
      </div>
    </div>
  );
}

export default TeamCard;