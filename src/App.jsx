import { useState } from 'react'
import './App.css'

function App() {
  const [teams, setTeams] = useState([])
  const [teamName, setTeamName] = useState('')
  const [currentRound, setCurrentRound] = useState(null)
  const [roundNumber, setRoundNumber] = useState(0)
  const [eliminatedTeams, setEliminatedTeams] = useState(new Set())
  const [tournamentStarted, setTournamentStarted] = useState(false)
  const [editingTeam, setEditingTeam] = useState(null)
  const [playerName, setPlayerName] = useState('')

  const addTeam = () => {
    if (teamName.trim() && teams.length < 32) {
      setTeams([...teams, { id: Date.now(), name: teamName.trim(), players: [] }])
      setTeamName('')
    }
  }

  const addPlayerToTeam = (teamId) => {
    if (playerName.trim()) {
      setTeams(teams.map(team => 
        team.id === teamId 
          ? { ...team, players: [...team.players, playerName.trim()] }
          : team
      ))
      setPlayerName('')
    }
  }

  const removePlayerFromTeam = (teamId, playerIndex) => {
    setTeams(teams.map(team => 
      team.id === teamId 
        ? { ...team, players: team.players.filter((_, i) => i !== playerIndex) }
        : team
    ))
  }

  const removeTeam = (id) => {
    setTeams(teams.filter(team => team.id !== id))
  }

  const startTournament = () => {
    if (teams.length < 2) {
      alert('Mindestens 2 Teams benötigt!')
      return
    }
    setTournamentStarted(true)
    setRoundNumber(1)
    generateRound(teams, 1)
  }

  const generateRound = (remainingTeams, round) => {
    const shuffled = [...remainingTeams].sort(() => Math.random() - 0.5)
    const matches = []
    
    for (let i = 0; i < shuffled.length; i += 2) {
      if (i + 1 < shuffled.length) {
        matches.push({
          id: `match-${round}-${i / 2}`,
          team1: shuffled[i],
          team2: shuffled[i + 1],
          winner: null
        })
      } else {
        // Ungerade Anzahl - Team bekommt Freilos
        matches.push({
          id: `match-${round}-${i / 2}`,
          team1: shuffled[i],
          team2: null,
          winner: shuffled[i]
        })
      }
    }
    
    setCurrentRound(matches)
  }

  const toggleElimination = (matchId, teamId) => {
    const match = currentRound.find(m => m.id === matchId)
    if (!match) return

    const updatedRound = currentRound.map(m => {
      if (m.id === matchId) {
        const winner = m.team1.id === teamId ? m.team1 : m.team2
        return { ...m, winner }
      }
      return m
    })

    setCurrentRound(updatedRound)
    setEliminatedTeams(new Set([...eliminatedTeams, 
      match.team1.id === teamId ? match.team2.id : match.team1.id
    ]))
  }

  const startNextRound = () => {
    const winners = currentRound
      .map(match => match.winner)
      .filter(winner => winner !== null)
    
    if (winners.length === 1) {
      // Turnier beendet!
      setCurrentRound([{
        id: 'final-winner',
        team1: winners[0],
        team2: null,
        winner: winners[0],
        isChampion: true
      }])
      setRoundNumber(roundNumber + 1)
      return
    }

    if (winners.length === 0) {
      alert('Bitte wähle die Gewinner für alle Matches aus!')
      return
    }

    // Prüfe ob alle Matches einen Gewinner haben
    const allMatchesHaveWinner = currentRound.every(match => match.winner !== null)
    if (!allMatchesHaveWinner) {
      alert('Bitte wähle für alle Matches einen Gewinner aus!')
      return
    }

    setRoundNumber(roundNumber + 1)
    generateRound(winners, roundNumber + 1)
    setEliminatedTeams(new Set())
  }

  const resetTournament = () => {
    setTournamentStarted(false)
    setCurrentRound(null)
    setRoundNumber(0)
    setEliminatedTeams(new Set())
    setEditingTeam(null)
    setPlayerName('')
  }

  return (
    <div className="app">
      <div className="container">
        <h1 className="title">🏆 Rocket League Turnier</h1>

        {!tournamentStarted ? (
          <div className="setup-phase">
            <div className="team-input-section">
              <h2>Teams erstellen</h2>
              <div className="input-group">
                <input
                  type="text"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addTeam()}
                  placeholder="Team-Name eingeben..."
                  className="team-input"
                />
                <button onClick={addTeam} className="btn btn-primary">
                  Team hinzufügen
                </button>
              </div>
              
              {teams.length > 0 && (
                <div className="teams-list">
                  <h3>Erstellte Teams ({teams.length})</h3>
                  <div className="teams-grid">
                    {teams.map(team => (
                      <div key={team.id} className="team-card">
                        <div className="team-card-header">
                          <span className="team-name">{team.name}</span>
                          <button 
                            onClick={() => removeTeam(team.id)}
                            className="btn-remove"
                          >
                            ×
                          </button>
                        </div>
                        {team.players && team.players.length > 0 && (
                          <div className="team-players">
                            {team.players.map((player, idx) => (
                              <span key={idx} className="player-tag">
                                {player}
                                <button 
                                  onClick={() => removePlayerFromTeam(team.id, idx)}
                                  className="player-remove"
                                >
                                  ×
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                        <div className="team-actions">
                          <button 
                            onClick={() => setEditingTeam(editingTeam === team.id ? null : team.id)}
                            className="btn-add-player"
                          >
                            {editingTeam === team.id ? 'Abbrechen' : '+ Spieler'}
                          </button>
                          {editingTeam === team.id && (
                            <div className="player-input-group">
                              <input
                                type="text"
                                value={playerName}
                                onChange={(e) => setPlayerName(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && addPlayerToTeam(team.id)}
                                placeholder="Spieler-Name..."
                                className="player-input"
                                autoFocus
                              />
                              <button 
                                onClick={() => addPlayerToTeam(team.id)}
                                className="btn-add"
                              >
                                Hinzufügen
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {teams.length >= 2 && (
                <button 
                  onClick={startTournament}
                  className="btn btn-start"
                >
                  Turnier starten
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="tournament-phase">
            <div className="tournament-header">
              <h2>Runde {roundNumber}</h2>
              <button onClick={resetTournament} className="btn btn-secondary">
                Neues Turnier
              </button>
            </div>

            {currentRound && (
              <div className="matches-container">
                {currentRound.map(match => (
                  <div 
                    key={match.id} 
                    className={`match-card ${match.isChampion ? 'champion-card' : ''}`}
                  >
                    {match.isChampion ? (
                      <div className="champion-announcement">
                        <h3>🏆 GEWINNER 🏆</h3>
                        <div className="champion-team">{match.winner.name}</div>
                        {match.winner.players && match.winner.players.length > 0 && (
                          <div className="champion-players">
                            {match.winner.players.map((player, idx) => (
                              <span key={idx} className="champion-player-tag">{player}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <>
                        <div className="match-header">
                          <span className="match-label">Match {currentRound.indexOf(match) + 1}</span>
                        </div>
                        <div className="match-teams">
                          <div 
                            className={`team-match team-orange ${match.winner?.id === match.team1.id ? 'winner' : ''} ${eliminatedTeams.has(match.team1.id) ? 'eliminated' : ''}`}
                            onClick={() => {
                              if (match.team2 && !match.winner) {
                                toggleElimination(match.id, match.team2.id)
                              }
                            }}
                          >
                            <div className="team-match-info">
                              <span className="team-match-name">{match.team1.name}</span>
                              {match.team1.players && match.team1.players.length > 0 && (
                                <div className="team-match-players">
                                  {match.team1.players.map((player, idx) => (
                                    <span key={idx} className="match-player-tag">{player}</span>
                                  ))}
                                </div>
                              )}
                            </div>
                            {match.winner?.id === match.team1.id && <span className="checkmark">✓</span>}
                          </div>
                          
                          {match.team2 ? (
                            <>
                              <div className="vs-divider">VS</div>
                              <div 
                                className={`team-match team-blue ${match.winner?.id === match.team2.id ? 'winner' : ''} ${eliminatedTeams.has(match.team2.id) ? 'eliminated' : ''}`}
                                onClick={() => {
                                  if (!match.winner) {
                                    toggleElimination(match.id, match.team1.id)
                                  }
                                }}
                              >
                                <div className="team-match-info">
                                  <span className="team-match-name">{match.team2.name}</span>
                                  {match.team2.players && match.team2.players.length > 0 && (
                                    <div className="team-match-players">
                                      {match.team2.players.map((player, idx) => (
                                        <span key={idx} className="match-player-tag">{player}</span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                                {match.winner?.id === match.team2.id && <span className="checkmark">✓</span>}
                              </div>
                            </>
                          ) : (
                            <div className="bye-notice">Freilos</div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}

            {currentRound && !currentRound[0]?.isChampion && (
              <div className="next-round-section">
                <button 
                  onClick={startNextRound}
                  className="btn btn-next-round"
                  disabled={!currentRound.every(m => m.winner !== null)}
                >
                  Runde {roundNumber + 1} starten
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default App

