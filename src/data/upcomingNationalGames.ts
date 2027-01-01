import type { Game } from '../types';

/**
 * National NFL (Weeks 15–18 through Jan 10, 2027) and NCAA FBS bowl matchups
 * (Dec 15, 2026 – Jan 2, 2027), excluding San Diego County hosted/played games
 * already tracked in SD_GAMES.
 * Explicit official primary logo paths prevent any cross-league code collisions.
 */
export const UPCOMING_NATIONAL_GAMES: Game[] = [
  {
    "id": "g-nat-nfl-w15-mia-gb-2026",
    "isNational": true,
    "espnEventId": "401873133",
    "eventName": "NFL Week 15",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · NFL",
    "dateLabel": "Sun, Dec 20",
    "timeLabel": "Final",
    "isoDate": "2026-12-20T10:00:00-08:00",
    "venueName": "Lambeau Field (Green Bay, WI)",
    "isHome": false,
    "network": "FOX",
    "headlineNote": "Jordan Love accounts for 3 TDs as the Packers beat the Dolphins 28-7",
    "away": {
      "code": "MIA",
      "name": "Miami Dolphins",
      "record": "1-13",
      "score": 7,
      "color": "#008E97",
      "logoUrl": "/assets/logos/nfl_mia.png",
      "lineScores": [
        0,
        7,
        0,
        0
      ]
    },
    "home": {
      "code": "GB",
      "name": "Green Bay Packers",
      "record": "8-6",
      "score": 28,
      "color": "#204E32",
      "logoUrl": "/assets/logos/nfl_gb.png",
      "lineScores": [
        0,
        14,
        0,
        14
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Jordan Love",
      "teamCode": "GB",
      "line": "21/31, 215 YDS, 2 TD"
    }
  },
  {
    "id": "g-nat-nfl-w15-ind-ten-2026",
    "isNational": true,
    "espnEventId": "401873131",
    "eventName": "NFL Week 15",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · NFL",
    "dateLabel": "Sun, Dec 20",
    "timeLabel": "Final",
    "isoDate": "2026-12-20T10:00:00-08:00",
    "venueName": "Nissan Stadium (Nashville, TN)",
    "isHome": false,
    "network": "CBS",
    "headlineNote": "Titans hold off a late Colts rally for a 20-14 win and rare AFC South sweep of division rival",
    "away": {
      "code": "IND",
      "name": "Indianapolis Colts",
      "record": "4-10",
      "score": 14,
      "color": "#003B75",
      "logoUrl": "/assets/logos/nfl_ind.png",
      "lineScores": [
        0,
        7,
        7,
        0
      ]
    },
    "home": {
      "code": "TEN",
      "name": "Tennessee Titans",
      "record": "3-11",
      "score": 20,
      "color": "#4495D2",
      "logoUrl": "/assets/logos/nfl_ten.png",
      "lineScores": [
        14,
        6,
        0,
        0
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Cam Ward",
      "teamCode": "TEN",
      "line": "25/37, 249 YDS, 2 TD"
    }
  },
  {
    "id": "g-nat-nfl-w15-cle-nyg-2026",
    "isNational": true,
    "espnEventId": "401873130",
    "eventName": "NFL Week 15",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · NFL",
    "dateLabel": "Sun, Dec 20",
    "timeLabel": "Final",
    "isoDate": "2026-12-20T10:00:00-08:00",
    "venueName": "MetLife Stadium (East Rutherford, NJ)",
    "isHome": false,
    "network": "CBS",
    "headlineNote": "Abdul Carter and Malik Nabers take over as the Giants rally to beat the Browns 21-13",
    "away": {
      "code": "CLE",
      "name": "Cleveland Browns",
      "record": "8-6",
      "score": 13,
      "color": "#472A08",
      "logoUrl": "/assets/logos/nfl_cle.png",
      "lineScores": [
        3,
        7,
        0,
        3
      ]
    },
    "home": {
      "code": "NYG",
      "name": "New York Giants",
      "record": "8-5-1",
      "score": 21,
      "color": "#003C7F",
      "logoUrl": "/assets/logos/nfl_nyg.png",
      "lineScores": [
        0,
        0,
        7,
        14
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Cam Skattebo",
      "teamCode": "NYG",
      "line": "18 CAR, 117 YDS, 1 TD"
    }
  },
  {
    "id": "g-nat-nfl-w15-no-tb-2026",
    "isNational": true,
    "espnEventId": "401873134",
    "eventName": "NFL Week 15",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · NFL",
    "dateLabel": "Sun, Dec 20",
    "timeLabel": "Final",
    "isoDate": "2026-12-20T10:00:00-08:00",
    "venueName": "Raymond James Stadium (Tampa, FL)",
    "isHome": false,
    "network": "FOX",
    "headlineNote": "Spencer Rattler throws for 241 yards and a touchdown as the Saints rally past the Buccaneers 32-20",
    "away": {
      "code": "NO",
      "name": "New Orleans Saints",
      "record": "4-10",
      "score": 32,
      "color": "#D3BC8D",
      "logoUrl": "/assets/logos/nfl_no.png",
      "lineScores": [
        3,
        0,
        22,
        7
      ]
    },
    "home": {
      "code": "TB",
      "name": "Tampa Bay Buccaneers",
      "record": "5-9",
      "score": 20,
      "color": "#BD1C36",
      "logoUrl": "/assets/logos/nfl_tb.png",
      "lineScores": [
        0,
        10,
        7,
        3
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Spencer Rattler",
      "teamCode": "NO",
      "line": "24/35, 241 YDS, 1 TD, 1 INT"
    }
  },
  {
    "id": "g-nat-nfl-w15-atl-wsh-2026",
    "isNational": true,
    "espnEventId": "401873127",
    "eventName": "NFL Week 15",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · NFL",
    "dateLabel": "Sun, Dec 20",
    "timeLabel": "Final",
    "isoDate": "2026-12-20T10:00:00-08:00",
    "venueName": "Northwest Stadium (Landover, MD)",
    "isHome": false,
    "network": "FOX",
    "headlineNote": "Andy Dalton leads Falcons rally with late touchdown, 2-point conversion to stun Commanders 22-21",
    "away": {
      "code": "ATL",
      "name": "Atlanta Falcons",
      "record": "4-10",
      "score": 22,
      "color": "#A71930",
      "logoUrl": "/assets/logos/nfl_atl.png",
      "lineScores": [
        0,
        0,
        14,
        8
      ]
    },
    "home": {
      "code": "WSH",
      "name": "Washington Commanders",
      "record": "6-7-1",
      "score": 21,
      "color": "#5A1414",
      "logoUrl": "/assets/logos/nfl_wsh.png",
      "lineScores": [
        0,
        7,
        7,
        7
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Andy Dalton",
      "teamCode": "ATL",
      "line": "24/37, 309 YDS, 3 TD, 1 INT"
    }
  },
  {
    "id": "g-nat-nfl-w15-jax-hou-2026",
    "isNational": true,
    "espnEventId": "401873132",
    "eventName": "NFL Week 15",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · NFL",
    "dateLabel": "Sun, Dec 20",
    "timeLabel": "Final",
    "isoDate": "2026-12-20T10:00:00-08:00",
    "venueName": "Reliant Stadium (Houston, TX)",
    "isHome": false,
    "network": "CBS",
    "headlineNote": "Jaguars grind out a gritty 16-10 win over the Texans to clinch a second straight AFC South title",
    "away": {
      "code": "JAX",
      "name": "Jacksonville Jaguars",
      "record": "10-4",
      "score": 16,
      "color": "#007487",
      "logoUrl": "/assets/logos/nfl_jax.png",
      "lineScores": [
        3,
        10,
        3,
        0
      ]
    },
    "home": {
      "code": "HOU",
      "name": "Houston Texans",
      "record": "5-9",
      "score": 10,
      "color": "#021018",
      "logoUrl": "/assets/logos/nfl_hou.png",
      "lineScores": [
        0,
        3,
        7,
        0
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Bhayshul Tuten",
      "teamCode": "JAX",
      "line": "21 CAR, 70 YDS, 1 TD"
    }
  },
  {
    "id": "g-nat-nfl-w15-nyj-ari-2026",
    "isNational": true,
    "espnEventId": "401873135",
    "eventName": "NFL Week 15",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · NFL",
    "dateLabel": "Sun, Dec 20",
    "timeLabel": "Final",
    "isoDate": "2026-12-20T13:05:00-08:00",
    "venueName": "State Farm Stadium (Glendale, AZ)",
    "isHome": false,
    "network": "FOX",
    "headlineNote": "Geno Smith throws 2 TDs and Jets top Cardinals 35-14 in their highest-scoring game of the season",
    "away": {
      "code": "NYJ",
      "name": "New York Jets",
      "record": "5-9",
      "score": 35,
      "color": "#115740",
      "logoUrl": "/assets/logos/nfl_nyj.png",
      "lineScores": [
        7,
        10,
        10,
        8
      ]
    },
    "home": {
      "code": "ARI",
      "name": "Arizona Cardinals",
      "record": "4-10",
      "score": 14,
      "color": "#A40227",
      "logoUrl": "/assets/logos/nfl_ari.png",
      "lineScores": [
        0,
        0,
        7,
        7
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Geno Smith",
      "teamCode": "NYJ",
      "line": "18/23, 261 YDS, 2 TD, 1 INT"
    }
  },
  {
    "id": "g-nat-nfl-w16-hou-phi-2026",
    "isNational": true,
    "eventName": "NFL Week 16 · Christmas Eve",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · NFL",
    "dateLabel": "Thu, Dec 24",
    "timeLabel": "Final",
    "isoDate": "2026-12-24T17:15:00-08:00",
    "venueName": "Lincoln Financial Field (Philadelphia, PA)",
    "isHome": false,
    "network": "Prime Video",
    "headlineNote": "Stroud connects with Harrison to rally Texans past Eagles 17-13 in rainy Philly",
    "away": {
      "code": "HOU",
      "name": "Houston Texans",
      "record": "6-9",
      "score": 17,
      "color": "#021018",
      "logoUrl": "/assets/logos/nfl_hou.png",
      "lineScores": [
        7,
        3,
        0,
        7
      ]
    },
    "home": {
      "code": "PHI",
      "name": "Philadelphia Eagles",
      "record": "4-11",
      "score": 13,
      "color": "#06424D",
      "logoUrl": "/assets/logos/nfl_phi.png",
      "lineScores": [
        0,
        7,
        3,
        3
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Tanner McKee",
      "teamCode": "PHI",
      "line": "14/26, 119 YDS"
    },
    "espnEventId": "401873140"
  },
  {
    "id": "g-nat-nfl-w16-gb-chi-2026",
    "isNational": true,
    "eventName": "NFL Week 16 · Christmas Day",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · NFL",
    "dateLabel": "Fri, Dec 25",
    "timeLabel": "Final",
    "isoDate": "2026-12-25T10:00:00-08:00",
    "venueName": "Soldier Field (Chicago, IL)",
    "isHome": false,
    "network": "Netflix",
    "headlineNote": "Swift scores 2 TDs as the Bears beat the Packers 21-19 to clinch playoff spot",
    "away": {
      "code": "GB",
      "name": "Green Bay Packers",
      "record": "8-7",
      "score": 19,
      "color": "#204E32",
      "logoUrl": "/assets/logos/nfl_gb.png",
      "lineScores": [
        0,
        10,
        0,
        9
      ]
    },
    "home": {
      "code": "CHI",
      "name": "Chicago Bears",
      "record": "12-3",
      "score": 21,
      "color": "#0B1C3A",
      "logoUrl": "/assets/logos/nfl_chi.png",
      "lineScores": [
        7,
        0,
        7,
        7
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Jordan Love",
      "teamCode": "GB",
      "line": "21/37, 270 YDS, 2 TD, 2 INT"
    },
    "espnEventId": "401873141"
  },
  {
    "id": "g-nat-nfl-w16-buf-den-2026",
    "isNational": true,
    "eventName": "NFL Week 16 · Christmas Day",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · NFL",
    "dateLabel": "Fri, Dec 25",
    "timeLabel": "Final",
    "isoDate": "2026-12-25T13:30:00-08:00",
    "venueName": "Empower Field at Mile High (Denver, CO)",
    "isHome": false,
    "network": "Netflix",
    "headlineNote": "Josh Allen’s late 46-yard TD stuns the Broncos, snapping Denver’s 18-game one-score streak",
    "away": {
      "code": "BUF",
      "name": "Buffalo Bills",
      "record": "13-2",
      "score": 24,
      "color": "#00338D",
      "logoUrl": "/assets/logos/nfl_buf.png",
      "lineScores": [
        3,
        7,
        0,
        14
      ]
    },
    "home": {
      "code": "DEN",
      "name": "Denver Broncos",
      "record": "11-4",
      "score": 20,
      "color": "#0A2343",
      "logoUrl": "/assets/logos/nfl_den.png",
      "lineScores": [
        3,
        3,
        3,
        11
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Bo Nix",
      "teamCode": "DEN",
      "line": "28/46, 311 YDS, 1 TD"
    },
    "espnEventId": "401873142"
  },
  {
    "id": "g-nat-nfl-w16-lar-sea-2026",
    "isNational": true,
    "eventName": "NFL Week 16 · Christmas Day",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · NFL",
    "dateLabel": "Fri, Dec 25",
    "timeLabel": "Final",
    "isoDate": "2026-12-25T17:15:00-08:00",
    "venueName": "Lumen Field (Seattle, WA)",
    "isHome": false,
    "network": "FOX",
    "headlineNote": "Seahawks capitalize on Rams' costly fourth-down gamble to strengthen playoff position",
    "away": {
      "code": "LAR",
      "name": "Los Angeles Rams",
      "record": "8-7",
      "score": 13,
      "color": "#003594",
      "logoUrl": "/assets/logos/nfl_lar.png",
      "lineScores": [
        7,
        3,
        0,
        3
      ]
    },
    "home": {
      "code": "SEA",
      "name": "Seattle Seahawks",
      "record": "10-5",
      "score": 20,
      "color": "#002A5C",
      "logoUrl": "/assets/logos/nfl_sea.png",
      "lineScores": [
        3,
        7,
        0,
        10
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Matthew Stafford",
      "teamCode": "LAR",
      "line": "24/41, 191 YDS, 2 INT"
    },
    "espnEventId": "401873143"
  },
  {
    "id": "g-nat-nfl-w16-cin-ind-2026",
    "isNational": true,
    "eventName": "NFL Week 16 · Saturday",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · NFL",
    "dateLabel": "Sat, Dec 26",
    "timeLabel": "Final",
    "isoDate": "2026-12-26T13:30:00-08:00",
    "venueName": "Lucas Oil Stadium (Indianapolis, IN)",
    "isHome": false,
    "network": "NFL Net",
    "headlineNote": "Perine's strong running gives AFC North-leading Bengals boost in crucial 41-23 victory over Colts",
    "away": {
      "code": "CIN",
      "name": "Cincinnati Bengals",
      "record": "10-5",
      "score": 41,
      "color": "#FB4F14",
      "logoUrl": "/assets/logos/nfl_cin.png",
      "lineScores": [
        7,
        13,
        14,
        7
      ]
    },
    "home": {
      "code": "IND",
      "name": "Indianapolis Colts",
      "record": "4-11",
      "score": 23,
      "color": "#003B75",
      "logoUrl": "/assets/logos/nfl_ind.png",
      "lineScores": [
        6,
        10,
        0,
        7
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Anthony Richardson Sr.",
      "teamCode": "IND",
      "line": "18/33, 203 YDS, 1 TD, 4 INT"
    },
    "espnEventId": "401873145"
  },
  {
    "id": "g-nat-nfl-w16-wsh-min-2026",
    "isNational": true,
    "eventName": "NFL Week 16 · Saturday",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · NFL",
    "dateLabel": "Sat, Dec 26",
    "timeLabel": "Final",
    "isoDate": "2026-12-26T17:00:00-08:00",
    "venueName": "U.S. Bank Stadium (Minneapolis, MN)",
    "isHome": false,
    "network": "NFL Net",
    "headlineNote": "Commanders get late stop in 17-10 win to keep Vikings from clinching",
    "away": {
      "code": "WSH",
      "name": "Washington Commanders",
      "record": "7-7-1",
      "score": 17,
      "color": "#5A1414",
      "logoUrl": "/assets/logos/nfl_wsh.png",
      "lineScores": [
        0,
        3,
        7,
        7
      ]
    },
    "home": {
      "code": "MIN",
      "name": "Minnesota Vikings",
      "record": "10-5",
      "score": 10,
      "color": "#4F2683",
      "logoUrl": "/assets/logos/nfl_min.png",
      "lineScores": [
        7,
        3,
        0,
        0
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Kirk Cousins",
      "teamCode": "MIN",
      "line": "27/36, 231 YDS, 1 INT"
    },
    "espnEventId": "401873147"
  },
  {
    "id": "g-nat-nfl-w16-tb-atl-2026",
    "isNational": true,
    "eventName": "NFL Week 16",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · NFL",
    "dateLabel": "Sun, Dec 27",
    "timeLabel": "Final",
    "isoDate": "2026-12-27T10:00:00-08:00",
    "venueName": "Mercedes-Benz Stadium (Atlanta, GA)",
    "isHome": false,
    "network": "CBS",
    "headlineNote": "Mayfield completes first 14 passes as Buccaneers shut down Falcons 26-9 to complete season sweep",
    "away": {
      "code": "TB",
      "name": "Tampa Bay Buccaneers",
      "record": "6-9",
      "score": 26,
      "color": "#BD1C36",
      "logoUrl": "/assets/logos/nfl_tb.png",
      "lineScores": [
        7,
        13,
        3,
        3
      ]
    },
    "home": {
      "code": "ATL",
      "name": "Atlanta Falcons",
      "record": "4-11",
      "score": 9,
      "color": "#A71930",
      "logoUrl": "/assets/logos/nfl_atl.png",
      "lineScores": [
        3,
        3,
        3,
        0
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Baker Mayfield",
      "teamCode": "TB",
      "line": "23/30, 212 YDS, 1 TD"
    },
    "espnEventId": "401873146"
  },
  {
    "id": "g-nat-nfl-w16-lac-mia-2026",
    "isNational": true,
    "eventName": "NFL Week 16",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · NFL",
    "dateLabel": "Sun, Dec 27",
    "timeLabel": "Final",
    "isoDate": "2026-12-27T10:00:00-08:00",
    "venueName": "Hard Rock Stadium (Miami Gardens, FL)",
    "isHome": false,
    "network": "FOX",
    "headlineNote": "Chargers find a way at the end, beat Dolphins 22-20 in matchup of teams with NFL's worst records",
    "away": {
      "code": "LAC",
      "name": "Los Angeles Chargers",
      "record": "3-12",
      "score": 22,
      "color": "#0080C6",
      "logoUrl": "/assets/logos/nfl_lac.png",
      "lineScores": [
        3,
        9,
        7,
        3
      ]
    },
    "home": {
      "code": "MIA",
      "name": "Miami Dolphins",
      "record": "1-14",
      "score": 20,
      "color": "#008E97",
      "logoUrl": "/assets/logos/nfl_mia.png",
      "lineScores": [
        0,
        7,
        3,
        10
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Malik Willis",
      "teamCode": "MIA",
      "line": "17/30, 233 YDS, 2 INT"
    },
    "espnEventId": "401873150"
  },
  {
    "id": "g-nat-nfl-w16-ari-no-2026",
    "isNational": true,
    "eventName": "NFL Week 16",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · NFL",
    "dateLabel": "Sun, Dec 27",
    "timeLabel": "Final",
    "isoDate": "2026-12-27T10:00:00-08:00",
    "venueName": "Caesars Superdome (New Orleans, LA)",
    "isHome": false,
    "network": "FOX",
    "headlineNote": "Spencer Rattler's 293 yards and 3 TDs lead the Saints to a 41-16 victory over the Cardinals",
    "away": {
      "code": "ARI",
      "name": "Arizona Cardinals",
      "record": "4-11",
      "score": 16,
      "color": "#A40227",
      "logoUrl": "/assets/logos/nfl_ari.png",
      "lineScores": [
        3,
        13,
        0,
        0
      ]
    },
    "home": {
      "code": "NO",
      "name": "New Orleans Saints",
      "record": "5-10",
      "score": 41,
      "color": "#D3BC8D",
      "logoUrl": "/assets/logos/nfl_no.png",
      "lineScores": [
        7,
        14,
        10,
        10
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Spencer Rattler",
      "teamCode": "NO",
      "line": "18/27, 293 YDS, 3 TD"
    },
    "espnEventId": "401873148"
  },
  {
    "id": "g-nat-nfl-w16-ne-nyj-2026",
    "isNational": true,
    "eventName": "NFL Week 16",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · NFL",
    "dateLabel": "Sun, Dec 27",
    "timeLabel": "Final",
    "isoDate": "2026-12-27T10:00:00-08:00",
    "venueName": "MetLife Stadium (East Rutherford, NJ)",
    "isHome": false,
    "network": "CBS",
    "headlineNote": "Jets soar past Patriots 34-0 as Cade Klubnik steps in after Geno Smith injures knee",
    "away": {
      "code": "NE",
      "name": "New England Patriots",
      "record": "8-7",
      "score": 0,
      "color": "#002A5C",
      "logoUrl": "/assets/logos/nfl_ne.png",
      "lineScores": [
        0,
        0,
        0,
        0
      ]
    },
    "home": {
      "code": "NYJ",
      "name": "New York Jets",
      "record": "6-9",
      "score": 34,
      "color": "#115740",
      "logoUrl": "/assets/logos/nfl_nyj.png",
      "lineScores": [
        7,
        10,
        14,
        3
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Cade Klubnik",
      "teamCode": "NYJ",
      "line": "18/27, 260 YDS, 2 TD"
    },
    "espnEventId": "401873151"
  },
  {
    "id": "g-nat-nfl-w16-car-pit-2026",
    "isNational": true,
    "eventName": "NFL Week 16",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · NFL",
    "dateLabel": "Sun, Dec 27",
    "timeLabel": "Final",
    "isoDate": "2026-12-27T10:00:00-08:00",
    "venueName": "Acrisure Stadium (Pittsburgh, PA)",
    "isHome": false,
    "network": "FOX",
    "headlineNote": "Panthers make life miserable for new Steelers QB Will Howard during ugly 16-6 victory",
    "away": {
      "code": "CAR",
      "name": "Carolina Panthers",
      "record": "9-6",
      "score": 16,
      "color": "#0085CA",
      "logoUrl": "/assets/logos/nfl_car.png",
      "lineScores": [
        0,
        7,
        3,
        6
      ]
    },
    "home": {
      "code": "PIT",
      "name": "Pittsburgh Steelers",
      "record": "8-6-1",
      "score": 6,
      "color": "#000000",
      "logoUrl": "/assets/logos/nfl_pit.png",
      "lineScores": [
        0,
        0,
        0,
        6
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Bryce Young",
      "teamCode": "CAR",
      "line": "18/34, 172 YDS, 1 TD"
    },
    "espnEventId": "401873144"
  },
  {
    "id": "g-nat-nfl-w16-cle-bal-2026",
    "isNational": true,
    "eventName": "NFL Week 16",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · OT · NFL",
    "dateLabel": "Sun, Dec 27",
    "timeLabel": "Final · OT",
    "isoDate": "2026-12-27T10:00:00-08:00",
    "venueName": "M&T Bank Stadium (Baltimore, MD)",
    "isHome": false,
    "network": "CBS",
    "headlineNote": "Ravens blow another late lead, but this time they prevail 23-20 in overtime against Browns",
    "away": {
      "code": "CLE",
      "name": "Cleveland Browns",
      "record": "8-7",
      "score": 20,
      "color": "#472A08",
      "logoUrl": "/assets/logos/nfl_cle.png",
      "lineScores": [
        3,
        3,
        0,
        14,
        0
      ]
    },
    "home": {
      "code": "BAL",
      "name": "Baltimore Ravens",
      "record": "5-9-1",
      "score": 23,
      "color": "#29126F",
      "logoUrl": "/assets/logos/nfl_bal.png",
      "lineScores": [
        7,
        6,
        7,
        0,
        3
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4",
      "OT"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Shedeur Sanders",
      "teamCode": "CLE",
      "line": "23/37, 232 YDS, 1 TD"
    },
    "espnEventId": "401873149"
  },
  {
    "id": "g-nat-nfl-w16-ten-lv-2026",
    "isNational": true,
    "eventName": "NFL Week 16",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · NFL",
    "dateLabel": "Sun, Dec 27",
    "timeLabel": "Final",
    "isoDate": "2026-12-27T13:05:00-08:00",
    "venueName": "Allegiant Stadium (Las Vegas, NV)",
    "isHome": false,
    "network": "FOX",
    "headlineNote": "Fernando Mendoza throws for 241 yards and Raiders beat Titans 16-10",
    "away": {
      "code": "TEN",
      "name": "Tennessee Titans",
      "record": "3-12",
      "score": 10,
      "color": "#4495D2",
      "logoUrl": "/assets/logos/nfl_ten.png",
      "lineScores": [
        0,
        0,
        3,
        7
      ]
    },
    "home": {
      "code": "LV",
      "name": "Las Vegas Raiders",
      "record": "6-9",
      "score": 16,
      "color": "#000000",
      "logoUrl": "/assets/logos/nfl_lv.png",
      "lineScores": [
        3,
        10,
        3,
        0
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Fernando Mendoza",
      "teamCode": "LV",
      "line": "29/35, 241 YDS"
    },
    "espnEventId": "401873152"
  },
  {
    "id": "g-nat-nfl-w16-sf-kc-2026",
    "isNational": true,
    "eventName": "NFL Week 16",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · NFL",
    "dateLabel": "Sun, Dec 27",
    "timeLabel": "Final",
    "isoDate": "2026-12-27T13:25:00-08:00",
    "venueName": "Arrowhead Stadium (Kansas City, MO)",
    "isHome": false,
    "network": "CBS",
    "headlineNote": "Mahomes throws 2 TD passes and the Chiefs shut down the 49ers' high-scoring offense in 20-9 victory",
    "away": {
      "code": "SF",
      "name": "San Francisco 49ers",
      "record": "13-2",
      "score": 9,
      "color": "#AA0000",
      "logoUrl": "/assets/logos/nfl_sf.png",
      "lineScores": [
        3,
        3,
        0,
        3
      ]
    },
    "home": {
      "code": "KC",
      "name": "Kansas City Chiefs",
      "record": "10-5",
      "score": 20,
      "color": "#E31837",
      "logoUrl": "/assets/logos/nfl_kc.png",
      "lineScores": [
        0,
        6,
        7,
        7
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Brock Purdy",
      "teamCode": "SF",
      "line": "20/33, 206 YDS, 2 INT"
    },
    "espnEventId": "401873153"
  },
  {
    "id": "g-nat-nfl-w16-jax-dal-2026",
    "isNational": true,
    "eventName": "Sunday Night Football",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · NFL",
    "dateLabel": "Sun, Dec 27",
    "timeLabel": "Final",
    "isoDate": "2026-12-27T17:20:00-08:00",
    "venueName": "AT&T Stadium (Arlington, TX)",
    "isHome": false,
    "network": "NBC",
    "headlineNote": "Trevor Lawrence throws for 2 TDs in return as Jaguars hang on to beat Cowboys 30-24",
    "away": {
      "code": "JAX",
      "name": "Jacksonville Jaguars",
      "record": "11-4",
      "score": 30,
      "color": "#007487",
      "logoUrl": "/assets/logos/nfl_jax.png",
      "lineScores": [
        14,
        6,
        0,
        10
      ]
    },
    "home": {
      "code": "DAL",
      "name": "Dallas Cowboys",
      "record": "5-10",
      "score": 24,
      "color": "#002A5C",
      "logoUrl": "/assets/logos/nfl_dal.png",
      "lineScores": [
        3,
        14,
        7,
        0
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Dak Prescott",
      "teamCode": "DAL",
      "line": "26/41, 287 YDS, 3 TD, 2 INT"
    },
    "espnEventId": "401873154"
  },
  {
    "id": "g-nat-nfl-w16-nyg-det-2026",
    "isNational": true,
    "eventName": "Monday Night Football",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · NFL",
    "dateLabel": "Mon, Dec 28",
    "timeLabel": "Final",
    "isoDate": "2026-12-28T17:15:00-08:00",
    "venueName": "Ford Field (Detroit, MI)",
    "isHome": false,
    "network": "ESPN / ABC",
    "headlineNote": "Gibbs scores 2 TDs, helps Lions hold on for 17-10 win over Giants to set up matchup with Bears",
    "away": {
      "code": "NYG",
      "name": "New York Giants",
      "record": "8-6-1",
      "score": 10,
      "color": "#003C7F",
      "logoUrl": "/assets/logos/nfl_nyg.png",
      "lineScores": [
        0,
        0,
        0,
        10
      ]
    },
    "home": {
      "code": "DET",
      "name": "Detroit Lions",
      "record": "12-3",
      "score": 17,
      "color": "#0076B6",
      "logoUrl": "/assets/logos/nfl_det.png",
      "lineScores": [
        0,
        14,
        0,
        3
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Jared Goff",
      "teamCode": "DET",
      "line": "24/32, 275 YDS, 1 TD"
    },
    "espnEventId": "401873155"
  },
  {
    "id": "g-nat-nfl-w17-bal-cin-2026",
    "isNational": true,
    "eventName": "NFL Week 17 · New Year’s Eve",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "final",
    "statusText": "Final · OT · NFL",
    "dateLabel": "Thu, Dec 31",
    "timeLabel": "Final · OT",
    "isoDate": "2026-12-31T17:15:00-08:00",
    "venueName": "Paycor Stadium (Cincinnati, OH)",
    "isHome": false,
    "network": "Prime Video",
    "headlineNote": "Bengals win AFC North title with 37-30 victory over Ravens",
    "away": {
      "code": "BAL",
      "name": "Baltimore Ravens",
      "record": "5-10-1",
      "score": 30,
      "color": "#29126F",
      "logoUrl": "/assets/logos/nfl_bal.png",
      "lineScores": [
        0,
        17,
        7,
        6,
        0
      ]
    },
    "home": {
      "code": "CIN",
      "name": "Cincinnati Bengals",
      "record": "11-5",
      "score": 37,
      "color": "#FB4F14",
      "logoUrl": "/assets/logos/nfl_cin.png",
      "lineScores": [
        7,
        10,
        6,
        7,
        7
      ]
    },
    "periodHeaders": [
      "1",
      "2",
      "3",
      "4",
      "OT"
    ],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Joe Burrow",
      "teamCode": "CIN",
      "line": "36/59, 410 YDS, 4 TD"
    },
    "espnEventId": "401873156"
  },
  {
    "id": "g-nat-nfl-w17-den-ne-2026",
    "isNational": true,
    "eventName": "NFL Week 17",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Jan 2–3 · 5:20 PM PT",
    "dateLabel": "Jan 2–3",
    "timeLabel": "5:20 PM PT",
    "isoDate": "2027-01-03T10:00:00-08:00",
    "venueName": "Gillette Stadium (Foxborough, MA)",
    "isHome": false,
    "network": "NBC",
    "headlineNote": "Broncos (11-4) visit Patriots (8-7) in NFL Week 17.",
    "away": {
      "code": "DEN",
      "name": "Denver Broncos",
      "record": "11-4",
      "score": null,
      "color": "#0A2343",
      "logoUrl": "/assets/logos/nfl_den.png"
    },
    "home": {
      "code": "NE",
      "name": "New England Patriots",
      "record": "8-7",
      "score": null,
      "color": "#002A5C",
      "logoUrl": "/assets/logos/nfl_ne.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 17",
      "teamCode": "NFL",
      "line": "Jan 2–3 · 5:20 PM PT · NBC"
    },
    "espnEventId": "401873157"
  },
  {
    "id": "g-nat-nfl-w17-kc-lac-2026",
    "isNational": true,
    "eventName": "NFL Week 17",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Jan 2–3 · 5:00 PM PT",
    "dateLabel": "Jan 2–3",
    "timeLabel": "5:00 PM PT",
    "isoDate": "2027-01-03T10:00:00-08:00",
    "venueName": "SoFi Stadium (Inglewood, CA)",
    "isHome": false,
    "network": "Peacock",
    "headlineNote": "Chiefs (10-5) visit Chargers (3-12) in NFL Week 17.",
    "away": {
      "code": "KC",
      "name": "Kansas City Chiefs",
      "record": "10-5",
      "score": null,
      "color": "#E31837",
      "logoUrl": "/assets/logos/nfl_kc.png"
    },
    "home": {
      "code": "LAC",
      "name": "Los Angeles Chargers",
      "record": "3-12",
      "score": null,
      "color": "#0080C6",
      "logoUrl": "/assets/logos/nfl_lac.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 17",
      "teamCode": "NFL",
      "line": "Jan 2–3 · 5:00 PM PT · Peacock"
    },
    "espnEventId": "401873158"
  },
  {
    "id": "g-nat-nfl-w17-lar-tb-2026",
    "isNational": true,
    "eventName": "NFL Week 17",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Jan 2–3 · 10:00 AM PT",
    "dateLabel": "Jan 2–3",
    "timeLabel": "10:00 AM PT",
    "isoDate": "2027-01-03T10:00:00-08:00",
    "venueName": "Raymond James Stadium (Tampa, FL)",
    "isHome": false,
    "network": "FOX",
    "headlineNote": "Rams (8-7) visit Buccaneers (6-9) in NFL Week 17.",
    "away": {
      "code": "LAR",
      "name": "Los Angeles Rams",
      "record": "8-7",
      "score": null,
      "color": "#003594",
      "logoUrl": "/assets/logos/nfl_lar.png"
    },
    "home": {
      "code": "TB",
      "name": "Tampa Bay Buccaneers",
      "record": "6-9",
      "score": null,
      "color": "#BD1C36",
      "logoUrl": "/assets/logos/nfl_tb.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 17",
      "teamCode": "NFL",
      "line": "Jan 2–3 · 10:00 AM PT · FOX"
    },
    "espnEventId": "401873159"
  },
  {
    "id": "g-nat-nfl-w17-wsh-jax-2026",
    "isNational": true,
    "eventName": "NFL Week 17",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Jan 2–3 · 1:30 PM PT",
    "dateLabel": "Jan 2–3",
    "timeLabel": "1:30 PM PT",
    "isoDate": "2027-01-03T10:00:00-08:00",
    "venueName": "EverBank Stadium (Jacksonville, FL)",
    "isHome": false,
    "network": "NBC",
    "headlineNote": "Commanders (7-7-1) visit Jaguars (11-4) in NFL Week 17.",
    "away": {
      "code": "WSH",
      "name": "Washington Commanders",
      "record": "7-7-1",
      "score": null,
      "color": "#5A1414",
      "logoUrl": "/assets/logos/nfl_wsh.png"
    },
    "home": {
      "code": "JAX",
      "name": "Jacksonville Jaguars",
      "record": "11-4",
      "score": null,
      "color": "#007487",
      "logoUrl": "/assets/logos/nfl_jax.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 17",
      "teamCode": "NFL",
      "line": "Jan 2–3 · 1:30 PM PT · NBC"
    },
    "espnEventId": "401873160"
  },
  {
    "id": "g-nat-nfl-w17-no-atl-2026",
    "isNational": true,
    "eventName": "NFL Week 17",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Sun, Jan 3 · 10:00 AM PT",
    "dateLabel": "Sun, Jan 3",
    "timeLabel": "10:00 AM PT",
    "isoDate": "2027-01-03T10:00:00-08:00",
    "venueName": "Mercedes-Benz Stadium (Atlanta, GA)",
    "isHome": false,
    "network": "FOX",
    "headlineNote": "Saints (5-10) visit Falcons (4-11) in NFL Week 17.",
    "away": {
      "code": "NO",
      "name": "New Orleans Saints",
      "record": "5-10",
      "score": null,
      "color": "#D3BC8D",
      "logoUrl": "/assets/logos/nfl_no.png"
    },
    "home": {
      "code": "ATL",
      "name": "Atlanta Falcons",
      "record": "4-11",
      "score": null,
      "color": "#A71930",
      "logoUrl": "/assets/logos/nfl_atl.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 17",
      "teamCode": "NFL",
      "line": "Sun, Jan 3 · 10:00 AM PT · FOX"
    },
    "espnEventId": "401873164"
  },
  {
    "id": "g-nat-nfl-w17-ind-cle-2026",
    "isNational": true,
    "eventName": "NFL Week 17",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Sun, Jan 3 · 10:00 AM PT",
    "dateLabel": "Sun, Jan 3",
    "timeLabel": "10:00 AM PT",
    "isoDate": "2027-01-03T10:00:00-08:00",
    "venueName": "Huntington Bank Field (Cleveland, OH)",
    "isHome": false,
    "network": "FOX",
    "headlineNote": "Colts (4-11) visit Browns (8-7) in NFL Week 17.",
    "away": {
      "code": "IND",
      "name": "Indianapolis Colts",
      "record": "4-11",
      "score": null,
      "color": "#003B75",
      "logoUrl": "/assets/logos/nfl_ind.png"
    },
    "home": {
      "code": "CLE",
      "name": "Cleveland Browns",
      "record": "8-7",
      "score": null,
      "color": "#472A08",
      "logoUrl": "/assets/logos/nfl_cle.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 17",
      "teamCode": "NFL",
      "line": "Sun, Jan 3 · 10:00 AM PT · FOX"
    },
    "espnEventId": "401873162"
  },
  {
    "id": "g-nat-nfl-w17-nyg-dal-2026",
    "isNational": true,
    "eventName": "NFL Week 17",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Sun, Jan 3 · 10:00 AM PT",
    "dateLabel": "Sun, Jan 3",
    "timeLabel": "10:00 AM PT",
    "isoDate": "2027-01-03T10:00:00-08:00",
    "venueName": "AT&T Stadium (Arlington, TX)",
    "isHome": false,
    "network": "FOX",
    "headlineNote": "Giants (8-6-1) visit Cowboys (5-10) in NFL Week 17.",
    "away": {
      "code": "NYG",
      "name": "New York Giants",
      "record": "8-6-1",
      "score": null,
      "color": "#003C7F",
      "logoUrl": "/assets/logos/nfl_nyg.png"
    },
    "home": {
      "code": "DAL",
      "name": "Dallas Cowboys",
      "record": "5-10",
      "score": null,
      "color": "#002A5C",
      "logoUrl": "/assets/logos/nfl_dal.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 17",
      "teamCode": "NFL",
      "line": "Sun, Jan 3 · 10:00 AM PT · FOX"
    },
    "espnEventId": "401873165"
  },
  {
    "id": "g-nat-nfl-w17-pit-ten-2026",
    "isNational": true,
    "eventName": "NFL Week 17",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Sun, Jan 3 · 10:00 AM PT",
    "dateLabel": "Sun, Jan 3",
    "timeLabel": "10:00 AM PT",
    "isoDate": "2027-01-03T10:00:00-08:00",
    "venueName": "Nissan Stadium (Nashville, TN)",
    "isHome": false,
    "network": "CBS",
    "headlineNote": "Steelers (8-6-1) visit Titans (3-12) in NFL Week 17.",
    "away": {
      "code": "PIT",
      "name": "Pittsburgh Steelers",
      "record": "8-6-1",
      "score": null,
      "color": "#000000",
      "logoUrl": "/assets/logos/nfl_pit.png"
    },
    "home": {
      "code": "TEN",
      "name": "Tennessee Titans",
      "record": "3-12",
      "score": null,
      "color": "#4495D2",
      "logoUrl": "/assets/logos/nfl_ten.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 17",
      "teamCode": "NFL",
      "line": "Sun, Jan 3 · 10:00 AM PT · CBS"
    },
    "espnEventId": "401873166"
  },
  {
    "id": "g-nat-nfl-w17-buf-mia-2026",
    "isNational": true,
    "eventName": "NFL Week 17",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Sun, Jan 3 · 10:00 AM PT",
    "dateLabel": "Sun, Jan 3",
    "timeLabel": "10:00 AM PT",
    "isoDate": "2027-01-03T10:00:00-08:00",
    "venueName": "Hard Rock Stadium (Miami Gardens, FL)",
    "isHome": false,
    "network": "CBS",
    "headlineNote": "Bills (13-2) visit Dolphins (1-14) in NFL Week 17.",
    "away": {
      "code": "BUF",
      "name": "Buffalo Bills",
      "record": "13-2",
      "score": null,
      "color": "#00338D",
      "logoUrl": "/assets/logos/nfl_buf.png"
    },
    "home": {
      "code": "MIA",
      "name": "Miami Dolphins",
      "record": "1-14",
      "score": null,
      "color": "#008E97",
      "logoUrl": "/assets/logos/nfl_mia.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 17",
      "teamCode": "NFL",
      "line": "Sun, Jan 3 · 10:00 AM PT · CBS"
    },
    "espnEventId": "401873161"
  },
  {
    "id": "g-nat-nfl-w17-min-nyj-2026",
    "isNational": true,
    "eventName": "NFL Week 17",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Sun, Jan 3 · 10:00 AM PT",
    "dateLabel": "Sun, Jan 3",
    "timeLabel": "10:00 AM PT",
    "isoDate": "2027-01-03T10:00:00-08:00",
    "venueName": "MetLife Stadium (East Rutherford, NJ)",
    "isHome": false,
    "network": "CBS",
    "headlineNote": "Vikings (10-5) visit Jets (6-9) in NFL Week 17.",
    "away": {
      "code": "MIN",
      "name": "Minnesota Vikings",
      "record": "10-5",
      "score": null,
      "color": "#4F2683",
      "logoUrl": "/assets/logos/nfl_min.png"
    },
    "home": {
      "code": "NYJ",
      "name": "New York Jets",
      "record": "6-9",
      "score": null,
      "color": "#115740",
      "logoUrl": "/assets/logos/nfl_nyj.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 17",
      "teamCode": "NFL",
      "line": "Sun, Jan 3 · 10:00 AM PT · CBS"
    },
    "espnEventId": "401873163"
  },
  {
    "id": "g-nat-nfl-w17-sea-car-2026",
    "isNational": true,
    "eventName": "NFL Week 17",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Sun, Jan 3 · 10:00 AM PT",
    "dateLabel": "Sun, Jan 3",
    "timeLabel": "10:00 AM PT",
    "isoDate": "2027-01-03T10:00:00-08:00",
    "venueName": "Bank of America Stadium (Charlotte, NC)",
    "isHome": false,
    "network": "CBS",
    "headlineNote": "Seahawks (10-5) visit Panthers (9-6) in NFL Week 17.",
    "away": {
      "code": "SEA",
      "name": "Seattle Seahawks",
      "record": "10-5",
      "score": null,
      "color": "#002A5C",
      "logoUrl": "/assets/logos/nfl_sea.png"
    },
    "home": {
      "code": "CAR",
      "name": "Carolina Panthers",
      "record": "9-6",
      "score": null,
      "color": "#0085CA",
      "logoUrl": "/assets/logos/nfl_car.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 17",
      "teamCode": "NFL",
      "line": "Sun, Jan 3 · 10:00 AM PT · CBS"
    },
    "espnEventId": "401873167"
  },
  {
    "id": "g-nat-nfl-w17-lv-ari-2026",
    "isNational": true,
    "eventName": "NFL Week 17",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Sun, Jan 3 · 1:05 PM PT",
    "dateLabel": "Sun, Jan 3",
    "timeLabel": "1:05 PM PT",
    "isoDate": "2027-01-03T13:05:00-08:00",
    "venueName": "State Farm Stadium (Glendale, AZ)",
    "isHome": false,
    "network": "CBS",
    "headlineNote": "Raiders (6-9) visit Cardinals (4-11) in NFL Week 17.",
    "away": {
      "code": "LV",
      "name": "Las Vegas Raiders",
      "record": "6-9",
      "score": null,
      "color": "#000000",
      "logoUrl": "/assets/logos/nfl_lv.png"
    },
    "home": {
      "code": "ARI",
      "name": "Arizona Cardinals",
      "record": "4-11",
      "score": null,
      "color": "#A40227",
      "logoUrl": "/assets/logos/nfl_ari.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 17",
      "teamCode": "NFL",
      "line": "Sun, Jan 3 · 1:05 PM PT · CBS"
    },
    "espnEventId": "401873168"
  },
  {
    "id": "g-nat-nfl-w17-det-chi-2026",
    "isNational": true,
    "eventName": "NFL Week 17",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Sun, Jan 3 · 1:25 PM PT",
    "dateLabel": "Sun, Jan 3",
    "timeLabel": "1:25 PM PT",
    "isoDate": "2027-01-03T13:25:00-08:00",
    "venueName": "Soldier Field (Chicago, IL)",
    "isHome": false,
    "network": "FOX",
    "headlineNote": "Lions (12-3) visit Bears (12-3) in NFL Week 17.",
    "away": {
      "code": "DET",
      "name": "Detroit Lions",
      "record": "12-3",
      "score": null,
      "color": "#0076B6",
      "logoUrl": "/assets/logos/nfl_det.png"
    },
    "home": {
      "code": "CHI",
      "name": "Chicago Bears",
      "record": "12-3",
      "score": null,
      "color": "#0B1C3A",
      "logoUrl": "/assets/logos/nfl_chi.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 17",
      "teamCode": "NFL",
      "line": "Sun, Jan 3 · 1:25 PM PT · FOX"
    },
    "espnEventId": "401873169"
  },
  {
    "id": "g-nat-nfl-w17-phi-sf-2026",
    "isNational": true,
    "eventName": "Sunday Night Football",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Sun, Jan 3 · 1:25 PM PT",
    "dateLabel": "Sun, Jan 3",
    "timeLabel": "1:25 PM PT",
    "isoDate": "2027-01-03T17:20:00-08:00",
    "venueName": "Levi's Stadium (Santa Clara, CA)",
    "isHome": false,
    "network": "FOX",
    "headlineNote": "Eagles (4-11) visit 49ers (13-2) in Sunday Night Football.",
    "away": {
      "code": "PHI",
      "name": "Philadelphia Eagles",
      "record": "4-11",
      "score": null,
      "color": "#06424D",
      "logoUrl": "/assets/logos/nfl_phi.png"
    },
    "home": {
      "code": "SF",
      "name": "San Francisco 49ers",
      "record": "13-2",
      "score": null,
      "color": "#AA0000",
      "logoUrl": "/assets/logos/nfl_sf.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Sunday Night Football",
      "teamCode": "NFL",
      "line": "Sun, Jan 3 · 1:25 PM PT · FOX"
    },
    "espnEventId": "401873170"
  },
  {
    "id": "g-nat-nfl-w17-hou-gb-2026",
    "isNational": true,
    "eventName": "Monday Night Football",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Mon, Jan 4 · 5:15 PM PT",
    "dateLabel": "Mon, Jan 4",
    "timeLabel": "5:15 PM PT",
    "isoDate": "2027-01-04T17:15:00-08:00",
    "venueName": "Lambeau Field (Green Bay, WI)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "Texans (6-9) visit Packers (8-7) in Monday Night Football.",
    "away": {
      "code": "HOU",
      "name": "Houston Texans",
      "record": "6-9",
      "score": null,
      "color": "#021018",
      "logoUrl": "/assets/logos/nfl_hou.png"
    },
    "home": {
      "code": "GB",
      "name": "Green Bay Packers",
      "record": "8-7",
      "score": null,
      "color": "#204E32",
      "logoUrl": "/assets/logos/nfl_gb.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Monday Night Football",
      "teamCode": "NFL",
      "line": "Mon, Jan 4 · 5:15 PM PT · ESPN"
    },
    "espnEventId": "401873171"
  },
  {
    "id": "g-nat-nfl-w18-nyj-buf-2026",
    "isNational": true,
    "eventName": "NFL Week 18",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Jan 9–10 · TBD",
    "dateLabel": "Jan 9–10",
    "timeLabel": "TBD",
    "isoDate": "2027-01-10T10:00:00-08:00",
    "venueName": "Highmark Stadium (Orchard Park, NY)",
    "isHome": false,
    "network": "TBD",
    "headlineNote": "Jets (6-9) visit Bills (13-2) in NFL Week 18.",
    "away": {
      "code": "NYJ",
      "name": "New York Jets",
      "record": "6-9",
      "score": null,
      "color": "#115740",
      "logoUrl": "/assets/logos/nfl_nyj.png"
    },
    "home": {
      "code": "BUF",
      "name": "Buffalo Bills",
      "record": "13-2",
      "score": null,
      "color": "#00338D",
      "logoUrl": "/assets/logos/nfl_buf.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 18",
      "teamCode": "NFL",
      "line": "Jan 9–10 · TBD · TBD"
    },
    "espnEventId": "401873181"
  },
  {
    "id": "g-nat-nfl-w18-cle-cin-2026",
    "isNational": true,
    "eventName": "NFL Week 18",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Jan 9–10 · TBD",
    "dateLabel": "Jan 9–10",
    "timeLabel": "TBD",
    "isoDate": "2027-01-10T10:00:00-08:00",
    "venueName": "Paycor Stadium (Cincinnati, OH)",
    "isHome": false,
    "network": "TBD",
    "headlineNote": "Browns (8-7) visit Bengals (11-5) in NFL Week 18.",
    "away": {
      "code": "CLE",
      "name": "Cleveland Browns",
      "record": "8-7",
      "score": null,
      "color": "#472A08",
      "logoUrl": "/assets/logos/nfl_cle.png"
    },
    "home": {
      "code": "CIN",
      "name": "Cincinnati Bengals",
      "record": "11-5",
      "score": null,
      "color": "#FB4F14",
      "logoUrl": "/assets/logos/nfl_cin.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 18",
      "teamCode": "NFL",
      "line": "Jan 9–10 · TBD · TBD"
    },
    "espnEventId": "401873174"
  },
  {
    "id": "g-nat-nfl-w18-lac-den-2026",
    "isNational": true,
    "eventName": "NFL Week 18",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Jan 9–10 · TBD",
    "dateLabel": "Jan 9–10",
    "timeLabel": "TBD",
    "isoDate": "2027-01-10T10:00:00-08:00",
    "venueName": "Empower Field at Mile High (Denver, CO)",
    "isHome": false,
    "network": "TBD",
    "headlineNote": "Chargers (3-12) visit Broncos (11-4) in NFL Week 18.",
    "away": {
      "code": "LAC",
      "name": "Los Angeles Chargers",
      "record": "3-12",
      "score": null,
      "color": "#0080C6",
      "logoUrl": "/assets/logos/nfl_lac.png"
    },
    "home": {
      "code": "DEN",
      "name": "Denver Broncos",
      "record": "11-4",
      "score": null,
      "color": "#0A2343",
      "logoUrl": "/assets/logos/nfl_den.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 18",
      "teamCode": "NFL",
      "line": "Jan 9–10 · TBD · TBD"
    },
    "espnEventId": "401873179"
  },
  {
    "id": "g-nat-nfl-w18-det-gb-2026",
    "isNational": true,
    "eventName": "NFL Week 18",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Jan 9–10 · TBD",
    "dateLabel": "Jan 9–10",
    "timeLabel": "TBD",
    "isoDate": "2027-01-10T10:00:00-08:00",
    "venueName": "Lambeau Field (Green Bay, WI)",
    "isHome": false,
    "network": "TBD",
    "headlineNote": "Lions (12-3) visit Packers (8-7) in NFL Week 18.",
    "away": {
      "code": "DET",
      "name": "Detroit Lions",
      "record": "12-3",
      "score": null,
      "color": "#0076B6",
      "logoUrl": "/assets/logos/nfl_det.png"
    },
    "home": {
      "code": "GB",
      "name": "Green Bay Packers",
      "record": "8-7",
      "score": null,
      "color": "#204E32",
      "logoUrl": "/assets/logos/nfl_gb.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 18",
      "teamCode": "NFL",
      "line": "Jan 9–10 · TBD · TBD"
    },
    "espnEventId": "401873176"
  },
  {
    "id": "g-nat-nfl-w18-jax-ind-2026",
    "isNational": true,
    "eventName": "NFL Week 18",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Jan 9–10 · TBD",
    "dateLabel": "Jan 9–10",
    "timeLabel": "TBD",
    "isoDate": "2027-01-10T10:00:00-08:00",
    "venueName": "Lucas Oil Stadium (Indianapolis, IN)",
    "isHome": false,
    "network": "TBD",
    "headlineNote": "Jaguars (11-4) visit Colts (4-11) in NFL Week 18.",
    "away": {
      "code": "JAX",
      "name": "Jacksonville Jaguars",
      "record": "11-4",
      "score": null,
      "color": "#007487",
      "logoUrl": "/assets/logos/nfl_jax.png"
    },
    "home": {
      "code": "IND",
      "name": "Indianapolis Colts",
      "record": "4-11",
      "score": null,
      "color": "#003B75",
      "logoUrl": "/assets/logos/nfl_ind.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 18",
      "teamCode": "NFL",
      "line": "Jan 9–10 · TBD · TBD"
    },
    "espnEventId": "401873177"
  },
  {
    "id": "g-nat-nfl-w18-lv-kc-2026",
    "isNational": true,
    "eventName": "NFL Week 18",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Jan 9–10 · TBD",
    "dateLabel": "Jan 9–10",
    "timeLabel": "TBD",
    "isoDate": "2027-01-10T10:00:00-08:00",
    "venueName": "Arrowhead Stadium (Kansas City, MO)",
    "isHome": false,
    "network": "TBD",
    "headlineNote": "Raiders (6-9) visit Chiefs (10-5) in NFL Week 18.",
    "away": {
      "code": "LV",
      "name": "Las Vegas Raiders",
      "record": "6-9",
      "score": null,
      "color": "#000000",
      "logoUrl": "/assets/logos/nfl_lv.png"
    },
    "home": {
      "code": "KC",
      "name": "Kansas City Chiefs",
      "record": "10-5",
      "score": null,
      "color": "#E31837",
      "logoUrl": "/assets/logos/nfl_kc.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 18",
      "teamCode": "NFL",
      "line": "Jan 9–10 · TBD · TBD"
    },
    "espnEventId": "401873178"
  },
  {
    "id": "g-nat-nfl-w18-sea-lar-2026",
    "isNational": true,
    "eventName": "NFL Week 18",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Jan 9–10 · TBD",
    "dateLabel": "Jan 9–10",
    "timeLabel": "TBD",
    "isoDate": "2027-01-10T10:00:00-08:00",
    "venueName": "SoFi Stadium (Inglewood, CA)",
    "isHome": false,
    "network": "TBD",
    "headlineNote": "Seahawks (10-5) visit Rams (8-7) in NFL Week 18.",
    "away": {
      "code": "SEA",
      "name": "Seattle Seahawks",
      "record": "10-5",
      "score": null,
      "color": "#002A5C",
      "logoUrl": "/assets/logos/nfl_sea.png"
    },
    "home": {
      "code": "LAR",
      "name": "Los Angeles Rams",
      "record": "8-7",
      "score": null,
      "color": "#003594",
      "logoUrl": "/assets/logos/nfl_lar.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 18",
      "teamCode": "NFL",
      "line": "Jan 9–10 · TBD · TBD"
    },
    "espnEventId": "401873185"
  },
  {
    "id": "g-nat-nfl-w18-chi-min-2026",
    "isNational": true,
    "eventName": "NFL Week 18",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Jan 9–10 · TBD",
    "dateLabel": "Jan 9–10",
    "timeLabel": "TBD",
    "isoDate": "2027-01-10T10:00:00-08:00",
    "venueName": "U.S. Bank Stadium (Minneapolis, MN)",
    "isHome": false,
    "network": "TBD",
    "headlineNote": "Bears (12-3) visit Vikings (10-5) in NFL Week 18.",
    "away": {
      "code": "CHI",
      "name": "Chicago Bears",
      "record": "12-3",
      "score": null,
      "color": "#0B1C3A",
      "logoUrl": "/assets/logos/nfl_chi.png"
    },
    "home": {
      "code": "MIN",
      "name": "Minnesota Vikings",
      "record": "10-5",
      "score": null,
      "color": "#4F2683",
      "logoUrl": "/assets/logos/nfl_min.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 18",
      "teamCode": "NFL",
      "line": "Jan 9–10 · TBD · TBD"
    },
    "espnEventId": "401873173"
  },
  {
    "id": "g-nat-nfl-w18-mia-ne-2026",
    "isNational": true,
    "eventName": "NFL Week 18",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Jan 9–10 · TBD",
    "dateLabel": "Jan 9–10",
    "timeLabel": "TBD",
    "isoDate": "2027-01-10T10:00:00-08:00",
    "venueName": "Gillette Stadium (Foxborough, MA)",
    "isHome": false,
    "network": "TBD",
    "headlineNote": "Dolphins (1-14) visit Patriots (8-7) in NFL Week 18.",
    "away": {
      "code": "MIA",
      "name": "Miami Dolphins",
      "record": "1-14",
      "score": null,
      "color": "#008E97",
      "logoUrl": "/assets/logos/nfl_mia.png"
    },
    "home": {
      "code": "NE",
      "name": "New England Patriots",
      "record": "8-7",
      "score": null,
      "color": "#002A5C",
      "logoUrl": "/assets/logos/nfl_ne.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 18",
      "teamCode": "NFL",
      "line": "Jan 9–10 · TBD · TBD"
    },
    "espnEventId": "401873180"
  },
  {
    "id": "g-nat-nfl-w18-tb-no-2026",
    "isNational": true,
    "eventName": "NFL Week 18",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Jan 9–10 · TBD",
    "dateLabel": "Jan 9–10",
    "timeLabel": "TBD",
    "isoDate": "2027-01-10T10:00:00-08:00",
    "venueName": "Caesars Superdome (New Orleans, LA)",
    "isHome": false,
    "network": "TBD",
    "headlineNote": "Buccaneers (6-9) visit Saints (5-10) in NFL Week 18.",
    "away": {
      "code": "TB",
      "name": "Tampa Bay Buccaneers",
      "record": "6-9",
      "score": null,
      "color": "#BD1C36",
      "logoUrl": "/assets/logos/nfl_tb.png"
    },
    "home": {
      "code": "NO",
      "name": "New Orleans Saints",
      "record": "5-10",
      "score": null,
      "color": "#D3BC8D",
      "logoUrl": "/assets/logos/nfl_no.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 18",
      "teamCode": "NFL",
      "line": "Jan 9–10 · TBD · TBD"
    },
    "espnEventId": "401873186"
  },
  {
    "id": "g-nat-nfl-w18-phi-nyg-2026",
    "isNational": true,
    "eventName": "NFL Week 18",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Jan 9–10 · TBD",
    "dateLabel": "Jan 9–10",
    "timeLabel": "TBD",
    "isoDate": "2027-01-10T10:00:00-08:00",
    "venueName": "MetLife Stadium (East Rutherford, NJ)",
    "isHome": false,
    "network": "TBD",
    "headlineNote": "Eagles (4-11) visit Giants (8-6-1) in NFL Week 18.",
    "away": {
      "code": "PHI",
      "name": "Philadelphia Eagles",
      "record": "4-11",
      "score": null,
      "color": "#06424D",
      "logoUrl": "/assets/logos/nfl_phi.png"
    },
    "home": {
      "code": "NYG",
      "name": "New York Giants",
      "record": "8-6-1",
      "score": null,
      "color": "#003C7F",
      "logoUrl": "/assets/logos/nfl_nyg.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 18",
      "teamCode": "NFL",
      "line": "Jan 9–10 · TBD · TBD"
    },
    "espnEventId": "401873182"
  },
  {
    "id": "g-nat-nfl-w18-sf-ari-2026",
    "isNational": true,
    "eventName": "NFL Week 18",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Jan 9–10 · TBD",
    "dateLabel": "Jan 9–10",
    "timeLabel": "TBD",
    "isoDate": "2027-01-10T10:00:00-08:00",
    "venueName": "State Farm Stadium (Glendale, AZ)",
    "isHome": false,
    "network": "TBD",
    "headlineNote": "49ers (13-2) visit Cardinals (4-11) in NFL Week 18.",
    "away": {
      "code": "SF",
      "name": "San Francisco 49ers",
      "record": "13-2",
      "score": null,
      "color": "#AA0000",
      "logoUrl": "/assets/logos/nfl_sf.png"
    },
    "home": {
      "code": "ARI",
      "name": "Arizona Cardinals",
      "record": "4-11",
      "score": null,
      "color": "#A40227",
      "logoUrl": "/assets/logos/nfl_ari.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 18",
      "teamCode": "NFL",
      "line": "Jan 9–10 · TBD · TBD"
    },
    "espnEventId": "401873184"
  },
  {
    "id": "g-nat-nfl-w18-dal-wsh-2026",
    "isNational": true,
    "eventName": "NFL Week 18",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Jan 9–10 · TBD",
    "dateLabel": "Jan 9–10",
    "timeLabel": "TBD",
    "isoDate": "2027-01-10T10:00:00-08:00",
    "venueName": "Northwest Stadium (Landover, MD)",
    "isHome": false,
    "network": "TBD",
    "headlineNote": "Cowboys (5-10) visit Commanders (7-7-1) in NFL Week 18.",
    "away": {
      "code": "DAL",
      "name": "Dallas Cowboys",
      "record": "5-10",
      "score": null,
      "color": "#002A5C",
      "logoUrl": "/assets/logos/nfl_dal.png"
    },
    "home": {
      "code": "WSH",
      "name": "Washington Commanders",
      "record": "7-7-1",
      "score": null,
      "color": "#5A1414",
      "logoUrl": "/assets/logos/nfl_wsh.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 18",
      "teamCode": "NFL",
      "line": "Jan 9–10 · TBD · TBD"
    },
    "espnEventId": "401873175"
  },
  {
    "id": "g-nat-nfl-w18-atl-car-2026",
    "isNational": true,
    "eventName": "NFL Week 18",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Jan 9–10 · TBD",
    "dateLabel": "Jan 9–10",
    "timeLabel": "TBD",
    "isoDate": "2027-01-10T10:00:00-08:00",
    "venueName": "Bank of America Stadium (Charlotte, NC)",
    "isHome": false,
    "network": "TBD",
    "headlineNote": "Falcons (4-11) visit Panthers (9-6) in NFL Week 18.",
    "away": {
      "code": "ATL",
      "name": "Atlanta Falcons",
      "record": "4-11",
      "score": null,
      "color": "#A71930",
      "logoUrl": "/assets/logos/nfl_atl.png"
    },
    "home": {
      "code": "CAR",
      "name": "Carolina Panthers",
      "record": "9-6",
      "score": null,
      "color": "#0085CA",
      "logoUrl": "/assets/logos/nfl_car.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 18",
      "teamCode": "NFL",
      "line": "Jan 9–10 · TBD · TBD"
    },
    "espnEventId": "401873172"
  },
  {
    "id": "g-nat-nfl-w18-pit-bal-2026",
    "isNational": true,
    "eventName": "NFL Week 18",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Jan 9–10 · TBD",
    "dateLabel": "Jan 9–10",
    "timeLabel": "TBD",
    "isoDate": "2027-01-10T10:00:00-08:00",
    "venueName": "M&T Bank Stadium (Baltimore, MD)",
    "isHome": false,
    "network": "TBD",
    "headlineNote": "Steelers (8-6-1) visit Ravens (5-10-1) in NFL Week 18.",
    "away": {
      "code": "PIT",
      "name": "Pittsburgh Steelers",
      "record": "8-6-1",
      "score": null,
      "color": "#000000",
      "logoUrl": "/assets/logos/nfl_pit.png"
    },
    "home": {
      "code": "BAL",
      "name": "Baltimore Ravens",
      "record": "5-10-1",
      "score": null,
      "color": "#29126F",
      "logoUrl": "/assets/logos/nfl_bal.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 18",
      "teamCode": "NFL",
      "line": "Jan 9–10 · TBD · TBD"
    },
    "espnEventId": "401873183"
  },
  {
    "id": "g-nat-nfl-w18-ten-hou-2026",
    "isNational": true,
    "eventName": "NFL Week 18",
    "league": "NFL",
    "categories": [
      "pro"
    ],
    "status": "upcoming",
    "statusText": "Jan 9–10 · TBD",
    "dateLabel": "Jan 9–10",
    "timeLabel": "TBD",
    "isoDate": "2027-01-10T10:00:00-08:00",
    "venueName": "Reliant Stadium (Houston, TX)",
    "isHome": false,
    "network": "TBD",
    "headlineNote": "Titans (3-12) visit Texans (6-9) in NFL Week 18.",
    "away": {
      "code": "TEN",
      "name": "Tennessee Titans",
      "record": "3-12",
      "score": null,
      "color": "#4495D2",
      "logoUrl": "/assets/logos/nfl_ten.png"
    },
    "home": {
      "code": "HOU",
      "name": "Houston Texans",
      "record": "6-9",
      "score": null,
      "color": "#021018",
      "logoUrl": "/assets/logos/nfl_hou.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "NFL Week 18",
      "teamCode": "NFL",
      "line": "Jan 9–10 · TBD · TBD"
    },
    "espnEventId": "401873187"
  },
  {
    "id": "g-nat-bowl-salutetoveteransbowl-2026",
    "isNational": true,
    "eventName": "Salute to Veterans Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "final",
    "statusText": "Final · Salute to Veterans Bowl",
    "dateLabel": "Tue, Dec 15",
    "timeLabel": "Final",
    "isoDate": "2026-12-15T14:30:00-08:00",
    "venueName": "Cramton Bowl (Montgomery, AL)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "Kennesaw St (6-7) and Tulsa (8-5) met in the IS4S Salute to Veterans Bowl at Cramton Bowl (Montgomery, AL).",
    "away": {
      "code": "KENN",
      "name": "Kennesaw State Owls",
      "record": "6-7",
      "score": 23,
      "color": "#FDBB30",
      "logoUrl": "/assets/logos/ncaa_kenn.png"
    },
    "home": {
      "code": "TLSA",
      "name": "Tulsa Golden Hurricane",
      "record": "8-5",
      "score": 29,
      "color": "#003595",
      "logoUrl": "/assets/logos/ncaa_tlsa.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Salute to Veterans Bowl",
      "teamCode": "FBS",
      "line": "Final · Cramton Bowl (Montgomery, AL)"
    }
  },
  {
    "id": "g-nat-bowl-friscofootballclassi-2026",
    "isNational": true,
    "eventName": "Frisco Football Classic",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "final",
    "statusText": "Final · Frisco Football Classic",
    "dateLabel": "Tue, Dec 15",
    "timeLabel": "Final",
    "isoDate": "2026-12-15T18:00:00-08:00",
    "venueName": "Ford Center At The Star (Frisco, TX)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "Buffalo (9-5) and North Texas (9-5) met in the Frisco Football Classic at Ford Center At The Star (Frisco, TX).",
    "away": {
      "code": "BUFF",
      "name": "Buffalo Bulls",
      "record": "9-5",
      "score": 35,
      "color": "#005BBB",
      "logoUrl": "/assets/logos/ncaa_buff.png"
    },
    "home": {
      "code": "UNT",
      "name": "North Texas Mean Green",
      "record": "9-5",
      "score": 44,
      "color": "#068F33",
      "logoUrl": "/assets/logos/ncaa_unt.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Frisco Football Classic",
      "teamCode": "FBS",
      "line": "Final · Ford Center At The Star (Frisco, TX)"
    }
  },
  {
    "id": "g-nat-bowl-sanjuanbowl-2026",
    "isNational": true,
    "eventName": "San Juan Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "final",
    "statusText": "Final · San Juan Bowl",
    "dateLabel": "Wed, Dec 16",
    "timeLabel": "Final",
    "isoDate": "2026-12-16T16:30:00-08:00",
    "venueName": "Hiram Bithorn Stadium (San Juan)",
    "isHome": false,
    "network": "CBSSN",
    "headlineNote": "South Alabama (7-6) and Fresno St (7-6) met in the TransPerfect San Juan Bowl at Hiram Bithorn Stadium (San Juan).",
    "away": {
      "code": "USA",
      "name": "South Alabama Jaguars",
      "record": "7-6",
      "score": 7,
      "color": "#00205B",
      "logoUrl": "/assets/logos/ncaa_usa.png"
    },
    "home": {
      "code": "FRES",
      "name": "Fresno State Bulldogs",
      "record": "7-6",
      "score": 38,
      "color": "#B1102B",
      "logoUrl": "/assets/logos/ncaa_fres.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "San Juan Bowl",
      "teamCode": "FBS",
      "line": "Final · Hiram Bithorn Stadium (San Juan)"
    }
  },
  {
    "id": "g-nat-bowl-myrtlebeachbowl-2026",
    "isNational": true,
    "eventName": "Myrtle Beach Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Mon, Dec 21 · Myrtle Beach Bowl",
    "dateLabel": "Mon, Dec 21",
    "timeLabel": "8:00 AM PT",
    "isoDate": "2026-12-21T08:00:00-08:00",
    "venueName": "Brooks Stadium (Conway, SC)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "App State (7-5) takes on MTSU (7-5) in the Myrtle Beach Bowl at Brooks Stadium (Conway, SC).",
    "away": {
      "code": "APP",
      "name": "App State Mountaineers",
      "record": "7-5",
      "score": null,
      "color": "#000000",
      "logoUrl": "/assets/logos/ncaa_app.png"
    },
    "home": {
      "code": "MTSU",
      "name": "Middle Tennessee Blue Raiders",
      "record": "7-5",
      "score": null,
      "color": "#036EB7",
      "logoUrl": "/assets/logos/ncaa_mtsu.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Myrtle Beach Bowl",
      "teamCode": "FBS",
      "line": "Mon, Dec 21 · 8:00 AM PT · ESPN"
    }
  },
  {
    "id": "g-nat-bowl-famousidahopotatobow-2026",
    "isNational": true,
    "eventName": "Famous Idaho Potato Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Mon, Dec 21 · Famous Idaho Potato Bowl",
    "dateLabel": "Mon, Dec 21",
    "timeLabel": "11:30 AM PT",
    "isoDate": "2026-12-21T11:30:00-08:00",
    "venueName": "Albertsons Stadium (Boise, ID)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "W Michigan (8-4) takes on Texas St (7-5) in the Famous Idaho Potato Bowl at Albertsons Stadium (Boise, ID).",
    "away": {
      "code": "WMU",
      "name": "Western Michigan Broncos",
      "record": "8-4",
      "score": null,
      "color": "#532E1F",
      "logoUrl": "/assets/logos/ncaa_wmu.png"
    },
    "home": {
      "code": "TXST",
      "name": "Texas State Bobcats",
      "record": "7-5",
      "score": null,
      "color": "#501214",
      "logoUrl": "/assets/logos/ncaa_txst.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Famous Idaho Potato Bowl",
      "teamCode": "FBS",
      "line": "Mon, Dec 21 · 11:30 AM PT · ESPN"
    }
  },
  {
    "id": "g-nat-bowl-puertoricobowl-2026",
    "isNational": true,
    "eventName": "Puerto Rico Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Tue, Dec 22 · Puerto Rico Bowl",
    "dateLabel": "Tue, Dec 22",
    "timeLabel": "10:30 AM PT",
    "isoDate": "2026-12-22T10:30:00-08:00",
    "venueName": "Juan Ramón Loubriel Stadium (Bayamon)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "Delaware (6-6) takes on Miami OH (8-4) in the Sanders Grossman Law Puerto Rico Bowl at Juan Ramón Loubriel Stadium (Bayamon).",
    "away": {
      "code": "DEL",
      "name": "Delaware Blue Hens",
      "record": "6-6",
      "score": null,
      "color": "#00539F",
      "logoUrl": "/assets/logos/ncaa_del.png"
    },
    "home": {
      "code": "M-OH",
      "name": "Miami (OH) RedHawks",
      "record": "8-4",
      "score": null,
      "color": "#C41230",
      "logoUrl": "/assets/logos/ncaa_moh.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Puerto Rico Bowl",
      "teamCode": "FBS",
      "line": "Tue, Dec 22 · 10:30 AM PT · ESPN"
    }
  },
  {
    "id": "g-nat-bowl-curebowl-2026",
    "isNational": true,
    "eventName": "Cure Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Tue, Dec 22 · Cure Bowl",
    "dateLabel": "Tue, Dec 22",
    "timeLabel": "2:00 PM PT",
    "isoDate": "2026-12-22T14:00:00-08:00",
    "venueName": "Acrisure Bounce House (Orlando, FL)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "Toledo (11-2) takes on GA Southern (9-4) in the StaffDNA Cure Bowl at Acrisure Bounce House (Orlando, FL).",
    "away": {
      "code": "TOL",
      "name": "Toledo Rockets",
      "record": "11-2",
      "score": null,
      "color": "#0B2240",
      "logoUrl": "/assets/logos/ncaa_tol.png"
    },
    "home": {
      "code": "GASO",
      "name": "Georgia Southern Eagles",
      "record": "9-4",
      "score": null,
      "color": "#041E42",
      "logoUrl": "/assets/logos/ncaa_gaso.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Cure Bowl",
      "teamCode": "FBS",
      "line": "Tue, Dec 22 · 2:00 PM PT · ESPN"
    }
  },
  {
    "id": "g-nat-bowl-independencebowl-2026",
    "isNational": true,
    "eventName": "Independence Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Tue, Dec 22 · Independence Bowl",
    "dateLabel": "Tue, Dec 22",
    "timeLabel": "5:30 PM PT",
    "isoDate": "2026-12-22T17:30:00-08:00",
    "venueName": "Independence Stadium (Shreveport, LA)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "Arizona St (6-6) takes on #22 Washington (8-4) in the Radiance Technologies Independence Bowl at Independence Stadium (Shreveport, LA).",
    "away": {
      "code": "ASU",
      "name": "Arizona State Sun Devils",
      "record": "6-6",
      "score": null,
      "color": "#FFC627",
      "logoUrl": "/assets/logos/ncaa_asu.png"
    },
    "home": {
      "code": "WASH",
      "name": "#22 Washington Huskies",
      "record": "8-4",
      "score": null,
      "color": "#33006F",
      "logoUrl": "/assets/logos/ncaa_wash.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Independence Bowl",
      "teamCode": "FBS",
      "line": "Tue, Dec 22 · 5:30 PM PT · ESPN"
    }
  },
  {
    "id": "g-nat-bowl-neworleansbowl-2026",
    "isNational": true,
    "eventName": "New Orleans Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Wed, Dec 23 · New Orleans Bowl",
    "dateLabel": "Wed, Dec 23",
    "timeLabel": "11:00 AM PT",
    "isoDate": "2026-12-23T11:00:00-08:00",
    "venueName": "Caesars Superdome (New Orleans, LA)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "Louisiana (9-3) takes on Jax State (10-3) in the AWM New Orleans Bowl at Caesars Superdome (New Orleans, LA).",
    "away": {
      "code": "UL",
      "name": "Louisiana Ragin' Cajuns",
      "record": "9-3",
      "score": null,
      "color": "#CE181E",
      "logoUrl": "/assets/logos/ncaa_ul.png"
    },
    "home": {
      "code": "JXST",
      "name": "Jacksonville State Gamecocks",
      "record": "10-3",
      "score": null,
      "color": "#CC0000",
      "logoUrl": "/assets/logos/ncaa_jxst.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "New Orleans Bowl",
      "teamCode": "FBS",
      "line": "Wed, Dec 23 · 11:00 AM PT · ESPN"
    }
  },
  {
    "id": "g-nat-bowl-armedforcesbowl-2026",
    "isNational": true,
    "eventName": "Armed Forces Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Wed, Dec 23 · Armed Forces Bowl",
    "dateLabel": "Wed, Dec 23",
    "timeLabel": "2:30 PM PT",
    "isoDate": "2026-12-23T14:30:00-08:00",
    "venueName": "Amon G. Carter Stadium (Fort Worth, TX)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "UTSA (11-2) takes on Air Force (9-3) in the Lockheed Martin Armed Forces Bowl at Amon G. Carter Stadium (Fort Worth, TX).",
    "away": {
      "code": "UTSA",
      "name": "UTSA Roadrunners",
      "record": "11-2",
      "score": null,
      "color": "#0C2340",
      "logoUrl": "/assets/logos/ncaa_utsa.png"
    },
    "home": {
      "code": "AFA",
      "name": "Air Force Falcons",
      "record": "9-3",
      "score": null,
      "color": "#003594",
      "logoUrl": "/assets/logos/ncaa_afa.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Armed Forces Bowl",
      "teamCode": "FBS",
      "line": "Wed, Dec 23 · 2:30 PM PT · ESPN"
    }
  },
  {
    "id": "g-nat-bowl-friscobowl-2026",
    "isNational": true,
    "eventName": "Frisco Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Wed, Dec 23 · Frisco Bowl",
    "dateLabel": "Wed, Dec 23",
    "timeLabel": "6:00 PM PT",
    "isoDate": "2026-12-23T18:00:00-08:00",
    "venueName": "Ford Center At The Star (Frisco, TX)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "Liberty (11-2) takes on New Mexico (11-2) in the Frisco Bowl at Ford Center At The Star (Frisco, TX).",
    "away": {
      "code": "LIB",
      "name": "Liberty Flames",
      "record": "11-2",
      "score": null,
      "color": "#0A254E",
      "logoUrl": "/assets/logos/ncaa_lib.png"
    },
    "home": {
      "code": "UNM",
      "name": "New Mexico Lobos",
      "record": "11-2",
      "score": null,
      "color": "#BA0C2F",
      "logoUrl": "/assets/logos/ncaa_unm.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Frisco Bowl",
      "teamCode": "FBS",
      "line": "Wed, Dec 23 · 6:00 PM PT · ESPN"
    }
  },
  {
    "id": "g-nat-bowl-newmexicobowl-2026",
    "isNational": true,
    "eventName": "New Mexico Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Thu, Dec 24 · New Mexico Bowl",
    "dateLabel": "Thu, Dec 24",
    "timeLabel": "11:30 AM PT",
    "isoDate": "2026-12-24T11:30:00-08:00",
    "venueName": "University Stadium (Albuquerque, NM)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "Wyoming (7-5) takes on Tulane (6-6) in the Isleta New Mexico Bowl at University Stadium (Albuquerque, NM).",
    "away": {
      "code": "WYO",
      "name": "Wyoming Cowboys",
      "record": "7-5",
      "score": null,
      "color": "#492F24",
      "logoUrl": "/assets/logos/ncaa_wyo.png"
    },
    "home": {
      "code": "TULN",
      "name": "Tulane Green Wave",
      "record": "6-6",
      "score": null,
      "color": "#006747",
      "logoUrl": "/assets/logos/ncaa_tuln.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "New Mexico Bowl",
      "teamCode": "FBS",
      "line": "Thu, Dec 24 · 11:30 AM PT · ESPN"
    }
  },
  {
    "id": "g-nat-bowl-pinstripebowl-2026",
    "isNational": true,
    "eventName": "Pinstripe Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Sat, Dec 26 · Pinstripe Bowl",
    "dateLabel": "Sat, Dec 26",
    "timeLabel": "9:00 AM PT",
    "isoDate": "2026-12-26T09:00:00-08:00",
    "venueName": "Yankee Stadium (Bronx, NY)",
    "isHome": false,
    "network": "ABC",
    "headlineNote": "Virginia (7-5) takes on Northwestern (7-5) in the Bad Boy Mowers Pinstripe Bowl at Yankee Stadium (Bronx, NY).",
    "away": {
      "code": "UVA",
      "name": "Virginia Cavaliers",
      "record": "7-5",
      "score": null,
      "color": "#232D4B",
      "logoUrl": "/assets/logos/ncaa_uva.png"
    },
    "home": {
      "code": "NU",
      "name": "Northwestern Wildcats",
      "record": "7-5",
      "score": null,
      "color": "#492F92",
      "logoUrl": "/assets/logos/ncaa_nu.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Pinstripe Bowl",
      "teamCode": "FBS",
      "line": "Sat, Dec 26 · 9:00 AM PT · ABC"
    }
  },
  {
    "id": "g-nat-bowl-fenwaybowl-2026",
    "isNational": true,
    "eventName": "Fenway Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Sat, Dec 26 · Fenway Bowl",
    "dateLabel": "Sat, Dec 26",
    "timeLabel": "11:00 AM PT",
    "isoDate": "2026-12-26T11:00:00-08:00",
    "venueName": "Fenway Park (Boston, MA)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "James Madison (9-3) takes on Pitt (6-6) in the Wasabi Fenway Bowl at Fenway Park (Boston, MA).",
    "away": {
      "code": "JMU",
      "name": "James Madison Dukes",
      "record": "9-3",
      "score": null,
      "color": "#450084",
      "logoUrl": "/assets/logos/ncaa_jmu.png"
    },
    "home": {
      "code": "PITT",
      "name": "Pittsburgh Panthers",
      "record": "6-6",
      "score": null,
      "color": "#003594",
      "logoUrl": "/assets/logos/ncaa_pitt.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Fenway Bowl",
      "teamCode": "FBS",
      "line": "Sat, Dec 26 · 11:00 AM PT · ESPN"
    }
  },
  {
    "id": "g-nat-bowl-dukesmayobowl-2026",
    "isNational": true,
    "eventName": "Duke's Mayo Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Sat, Dec 26 · Duke's Mayo Bowl",
    "dateLabel": "Sat, Dec 26",
    "timeLabel": "12:30 PM PT",
    "isoDate": "2026-12-26T12:30:00-08:00",
    "venueName": "Bank of America Stadium (Charlotte, NC)",
    "isHome": false,
    "network": "ABC",
    "headlineNote": "Illinois (6-6) takes on North Carolina (6-6) in the Duke's Mayo Bowl at Bank of America Stadium (Charlotte, NC).",
    "away": {
      "code": "ILL",
      "name": "Illinois Fighting Illini",
      "record": "6-6",
      "score": null,
      "color": "#FF5F05",
      "logoUrl": "/assets/logos/ncaa_ill.png"
    },
    "home": {
      "code": "UNC",
      "name": "North Carolina Tar Heels",
      "record": "6-6",
      "score": null,
      "color": "#7BAFD4",
      "logoUrl": "/assets/logos/ncaa_unc.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Duke's Mayo Bowl",
      "teamCode": "FBS",
      "line": "Sat, Dec 26 · 12:30 PM PT · ABC"
    }
  },
  {
    "id": "g-nat-bowl-68venturesbowl-2026",
    "isNational": true,
    "eventName": "68 Ventures Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Sat, Dec 26 · 68 Ventures Bowl",
    "dateLabel": "Sat, Dec 26",
    "timeLabel": "2:30 PM PT",
    "isoDate": "2026-12-26T14:30:00-08:00",
    "venueName": "Hancock Whitney Stadium (Mobile, AL)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "Marshall (7-5) takes on C Michigan (6-6) in the 68 Ventures Bowl at Hancock Whitney Stadium (Mobile, AL).",
    "away": {
      "code": "MRSH",
      "name": "Marshall Thundering Herd",
      "record": "7-5",
      "score": null,
      "color": "#00B140",
      "logoUrl": "/assets/logos/ncaa_mrsh.png"
    },
    "home": {
      "code": "CMU",
      "name": "Central Michigan Chippewas",
      "record": "6-6",
      "score": null,
      "color": "#4C0027",
      "logoUrl": "/assets/logos/ncaa_cmu.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "68 Ventures Bowl",
      "teamCode": "FBS",
      "line": "Sat, Dec 26 · 2:30 PM PT · ESPN"
    }
  },
  {
    "id": "g-nat-bowl-cactusbowl-2026",
    "isNational": true,
    "eventName": "Cactus Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Sat, Dec 26 · Cactus Bowl",
    "dateLabel": "Sat, Dec 26",
    "timeLabel": "4:30 PM PT",
    "isoDate": "2026-12-26T16:30:00-08:00",
    "venueName": "Mountain America Stadium (Tempe, AZ)",
    "isHome": false,
    "network": "ABC",
    "headlineNote": "Minnesota (6-6) takes on UCF (6-6) in the Cactus Bowl at Mountain America Stadium (Tempe, AZ).",
    "away": {
      "code": "MINN",
      "name": "Minnesota Golden Gophers",
      "record": "6-6",
      "score": null,
      "color": "#5E0A2F",
      "logoUrl": "/assets/logos/ncaa_minn.png"
    },
    "home": {
      "code": "UCF",
      "name": "UCF Knights",
      "record": "6-6",
      "score": null,
      "color": "#000000",
      "logoUrl": "/assets/logos/ncaa_ucf.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Cactus Bowl",
      "teamCode": "FBS",
      "line": "Sat, Dec 26 · 4:30 PM PT · ABC"
    }
  },
  {
    "id": "g-nat-bowl-militarybowl-2026",
    "isNational": true,
    "eventName": "Military Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Mon, Dec 28 · Military Bowl",
    "dateLabel": "Mon, Dec 28",
    "timeLabel": "11:00 AM PT",
    "isoDate": "2026-12-28T11:00:00-08:00",
    "venueName": "Navy-Marine Corps Memorial Stadium (Annapolis, MD)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "Army (7-5) takes on Virginia Tech (6-6) in the Freedom Mortgage Military Bowl at Navy-Marine Corps Memorial Stadium (Annapolis, MD).",
    "away": {
      "code": "ARMY",
      "name": "Army Black Knights",
      "record": "7-5",
      "score": null,
      "color": "#000000",
      "logoUrl": "/assets/logos/ncaa_army.png"
    },
    "home": {
      "code": "VT",
      "name": "Virginia Tech Hokies",
      "record": "6-6",
      "score": null,
      "color": "#6A2C3E",
      "logoUrl": "/assets/logos/ncaa_vt.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Military Bowl",
      "teamCode": "FBS",
      "line": "Mon, Dec 28 · 11:00 AM PT · ESPN"
    }
  },
  {
    "id": "g-nat-bowl-birminghambowl-2026",
    "isNational": true,
    "eventName": "Birmingham Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Tue, Dec 29 · Birmingham Bowl",
    "dateLabel": "Tue, Dec 29",
    "timeLabel": "11:00 AM PT",
    "isoDate": "2026-12-29T11:00:00-08:00",
    "venueName": "Protective Stadium (Birmingham, AL)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "East Carolina (7-5) takes on South Carolina (6-6) in the JLab Birmingham Bowl at Protective Stadium (Birmingham, AL).",
    "away": {
      "code": "ECU",
      "name": "East Carolina Pirates",
      "record": "7-5",
      "score": null,
      "color": "#582C83",
      "logoUrl": "/assets/logos/ncaa_ecu.png"
    },
    "home": {
      "code": "SC",
      "name": "South Carolina Gamecocks",
      "record": "6-6",
      "score": null,
      "color": "#73000A",
      "logoUrl": "/assets/logos/ncaa_sc.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Birmingham Bowl",
      "teamCode": "FBS",
      "line": "Tue, Dec 29 · 11:00 AM PT · ESPN"
    }
  },
  {
    "id": "g-nat-bowl-poptartsbowl-2026",
    "isNational": true,
    "eventName": "Pop-Tarts Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Tue, Dec 29 · Pop-Tarts Bowl",
    "dateLabel": "Tue, Dec 29",
    "timeLabel": "2:30 PM PT",
    "isoDate": "2026-12-29T14:30:00-08:00",
    "venueName": "Camping World Stadium (Orlando, FL)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "Oklahoma St (8-4) takes on Clemson (8-4) in the Pop-Tarts Bowl at Camping World Stadium (Orlando, FL).",
    "away": {
      "code": "OKST",
      "name": "Oklahoma State Cowboys",
      "record": "8-4",
      "score": null,
      "color": "#FE5C00",
      "logoUrl": "/assets/logos/ncaa_okst.png"
    },
    "home": {
      "code": "CLEM",
      "name": "Clemson Tigers",
      "record": "8-4",
      "score": null,
      "color": "#F56600",
      "logoUrl": "/assets/logos/ncaa_clem.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Pop-Tarts Bowl",
      "teamCode": "FBS",
      "line": "Tue, Dec 29 · 2:30 PM PT · ESPN"
    }
  },
  {
    "id": "g-nat-bowl-alamobowl-2026",
    "isNational": true,
    "eventName": "Alamo Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Tue, Dec 29 · Alamo Bowl",
    "dateLabel": "Tue, Dec 29",
    "timeLabel": "6:00 PM PT",
    "isoDate": "2026-12-29T18:00:00-08:00",
    "venueName": "Alamodome (San Antonio, TX)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "#18 Houston (9-3) takes on #17 Oregon (8-4) in the Valero Alamo Bowl at Alamodome (San Antonio, TX).",
    "away": {
      "code": "HOU",
      "name": "#18 Houston Cougars",
      "record": "9-3",
      "score": null,
      "color": "#C8102E",
      "logoUrl": "/assets/logos/ncaa_hou.png"
    },
    "home": {
      "code": "ORE",
      "name": "#17 Oregon Ducks",
      "record": "8-4",
      "score": null,
      "color": "#00934B",
      "logoUrl": "/assets/logos/ncaa_ore.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Alamo Bowl",
      "teamCode": "FBS",
      "line": "Tue, Dec 29 · 6:00 PM PT · ESPN"
    }
  },
  {
    "id": "g-nat-bowl-gatorbowl-2026",
    "isNational": true,
    "eventName": "Gator Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Wed, Dec 30 · Gator Bowl",
    "dateLabel": "Wed, Dec 30",
    "timeLabel": "8:30 AM PT",
    "isoDate": "2026-12-30T08:30:00-08:00",
    "venueName": "EverBank Stadium (Jacksonville, FL)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "Louisville (8-4) takes on #23 Auburn (8-4) in the TaxSlayer Gator Bowl at EverBank Stadium (Jacksonville, FL).",
    "away": {
      "code": "LOU",
      "name": "Louisville Cardinals",
      "record": "8-4",
      "score": null,
      "color": "#C9001F",
      "logoUrl": "/assets/logos/ncaa_lou.png"
    },
    "home": {
      "code": "AUB",
      "name": "#23 Auburn Tigers",
      "record": "8-4",
      "score": null,
      "color": "#002B5C",
      "logoUrl": "/assets/logos/ncaa_aub.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Gator Bowl",
      "teamCode": "FBS",
      "line": "Wed, Dec 30 · 8:30 AM PT · ESPN"
    }
  },
  {
    "id": "g-nat-bowl-musiccitybowl-2026",
    "isNational": true,
    "eventName": "Music City Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Wed, Dec 30 · Music City Bowl",
    "dateLabel": "Wed, Dec 30",
    "timeLabel": "12:00 PM PT",
    "isoDate": "2026-12-30T12:00:00-08:00",
    "venueName": "Nissan Stadium (Nashville, TN)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "Penn State (7-5) takes on #24 Kentucky (8-4) in the Liberty Mutual Music City Bowl at Nissan Stadium (Nashville, TN).",
    "away": {
      "code": "PSU",
      "name": "Penn State Nittany Lions",
      "record": "7-5",
      "score": null,
      "color": "#061440",
      "logoUrl": "/assets/logos/ncaa_psu.png"
    },
    "home": {
      "code": "UK",
      "name": "#24 Kentucky Wildcats",
      "record": "8-4",
      "score": null,
      "color": "#0033A0",
      "logoUrl": "/assets/logos/ncaa_uk.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Music City Bowl",
      "teamCode": "FBS",
      "line": "Wed, Dec 30 · 12:00 PM PT · ESPN"
    }
  },
  {
    "id": "g-nat-bowl-reliaquestbowl-2026",
    "isNational": true,
    "eventName": "ReliaQuest Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Thu, Dec 31 · ReliaQuest Bowl",
    "dateLabel": "Thu, Dec 31",
    "timeLabel": "9:00 AM PT",
    "isoDate": "2026-12-31T09:00:00-08:00",
    "venueName": "Raymond James Stadium (Tampa, FL)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "#19 Florida (8-4) takes on Nebraska (7-5) in the ReliaQuest Bowl at Raymond James Stadium (Tampa, FL).",
    "away": {
      "code": "FLA",
      "name": "#19 Florida Gators",
      "record": "8-4",
      "score": null,
      "color": "#0021A5",
      "logoUrl": "/assets/logos/ncaa_fla.png"
    },
    "home": {
      "code": "NEB",
      "name": "Nebraska Cornhuskers",
      "record": "7-5",
      "score": null,
      "color": "#E31937",
      "logoUrl": "/assets/logos/ncaa_neb.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "ReliaQuest Bowl",
      "teamCode": "FBS",
      "line": "Thu, Dec 31 · 9:00 AM PT · ESPN"
    }
  },
  {
    "id": "g-nat-bowl-sunbowl-2026",
    "isNational": true,
    "eventName": "Sun Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Thu, Dec 31 · Sun Bowl",
    "dateLabel": "Thu, Dec 31",
    "timeLabel": "11:00 AM PT",
    "isoDate": "2026-12-31T11:00:00-08:00",
    "venueName": "Sun Bowl (El Paso, TX)",
    "isHome": false,
    "network": "CBS",
    "headlineNote": "SMU (7-5) takes on #15 UCLA (10-3) in the Old El Paso Sun Bowl at Sun Bowl (El Paso, TX).",
    "away": {
      "code": "SMU",
      "name": "SMU Mustangs",
      "record": "7-5",
      "score": null,
      "color": "#A80000",
      "logoUrl": "/assets/logos/ncaa_smu.png"
    },
    "home": {
      "code": "UCLA",
      "name": "#15 UCLA Bruins",
      "record": "10-3",
      "score": null,
      "color": "#2774AE",
      "logoUrl": "/assets/logos/ncaa_ucla.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Sun Bowl",
      "teamCode": "FBS",
      "line": "Thu, Dec 31 · 11:00 AM PT · CBS"
    }
  },
  {
    "id": "g-nat-bowl-lasvegasbowl-2026",
    "isNational": true,
    "eventName": "Las Vegas Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Thu, Dec 31 · Las Vegas Bowl",
    "dateLabel": "Thu, Dec 31",
    "timeLabel": "12:45 PM PT",
    "isoDate": "2026-12-31T12:45:00-08:00",
    "venueName": "Allegiant Stadium (Las Vegas, NV)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "#12 USC (9-3) takes on #21 Ole Miss (8-4) in the Las Vegas Bowl at Allegiant Stadium (Las Vegas, NV).",
    "away": {
      "code": "USC",
      "name": "#12 USC Trojans",
      "record": "9-3",
      "score": null,
      "color": "#9D2235",
      "logoUrl": "/assets/logos/ncaa_usc.png"
    },
    "home": {
      "code": "MISS",
      "name": "#21 Ole Miss Rebels",
      "record": "8-4",
      "score": null,
      "color": "#13294B",
      "logoUrl": "/assets/logos/ncaa_miss.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Las Vegas Bowl",
      "teamCode": "FBS",
      "line": "Thu, Dec 31 · 12:45 PM PT · ESPN"
    }
  },
  {
    "id": "g-nat-bowl-texasbowl-2027",
    "isNational": true,
    "eventName": "Texas Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Thu, Dec 31 · Texas Bowl",
    "dateLabel": "Thu, Dec 31",
    "timeLabel": "4:30 PM PT",
    "isoDate": "2026-12-31T16:30:00-08:00",
    "venueName": "Reliant Stadium (Houston, TX)",
    "isHome": false,
    "network": "ESPN",
    "headlineNote": "Baylor (6-6) takes on Missouri (7-5) in the Kinder's Texas Bowl at Reliant Stadium (Houston, TX).",
    "away": {
      "code": "BAY",
      "name": "Baylor Bears",
      "record": "6-6",
      "score": null,
      "color": "#154734",
      "logoUrl": "/assets/logos/ncaa_bay.png"
    },
    "home": {
      "code": "MIZ",
      "name": "Missouri Tigers",
      "record": "7-5",
      "score": null,
      "color": "#F1B82D",
      "logoUrl": "/assets/logos/ncaa_miz.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Texas Bowl",
      "teamCode": "FBS",
      "line": "Thu, Dec 31 · 4:30 PM PT · ESPN"
    }
  },
  {
    "id": "g-nat-bowl-citrusbowl-2027",
    "isNational": true,
    "eventName": "Citrus Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Sat, Jan 2 · Citrus Bowl",
    "dateLabel": "Sat, Jan 2",
    "timeLabel": "9:00 AM PT",
    "isoDate": "2027-01-02T09:00:00-08:00",
    "venueName": "Camping World Stadium (Orlando, FL)",
    "isHome": false,
    "network": "ABC",
    "headlineNote": "#14 Oklahoma (8-4) takes on #25 Wisconsin (8-4) in the Ethos Citrus Bowl at Camping World Stadium (Orlando, FL).",
    "away": {
      "code": "OU",
      "name": "#14 Oklahoma Sooners",
      "record": "8-4",
      "score": null,
      "color": "#990000",
      "logoUrl": "/assets/logos/ncaa_ou.png"
    },
    "home": {
      "code": "WIS",
      "name": "#25 Wisconsin Badgers",
      "record": "8-4",
      "score": null,
      "color": "#A00000",
      "logoUrl": "/assets/logos/ncaa_wis.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Citrus Bowl",
      "teamCode": "FBS",
      "line": "Sat, Jan 2 · 9:00 AM PT · ABC"
    }
  },
  {
    "id": "g-nat-bowl-firstresponderbowl-2027",
    "isNational": true,
    "eventName": "First Responder Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Sat, Jan 2 · First Responder Bowl",
    "dateLabel": "Sat, Jan 2",
    "timeLabel": "12:30 PM PT",
    "isoDate": "2027-01-02T12:30:00-08:00",
    "venueName": "Gerald J. Ford Stadium (Dallas, TX)",
    "isHome": false,
    "network": "ABC",
    "headlineNote": "Memphis (8-4) takes on Louisiana Tech (9-4) in the SERVPRO First Responder Bowl at Gerald J. Ford Stadium (Dallas, TX).",
    "away": {
      "code": "MEM",
      "name": "Memphis Tigers",
      "record": "8-4",
      "score": null,
      "color": "#004991",
      "logoUrl": "/assets/logos/ncaa_mem.png"
    },
    "home": {
      "code": "LT",
      "name": "Louisiana Tech Bulldogs",
      "record": "9-4",
      "score": null,
      "color": "#003087",
      "logoUrl": "/assets/logos/ncaa_lt.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "First Responder Bowl",
      "teamCode": "FBS",
      "line": "Sat, Jan 2 · 12:30 PM PT · ABC"
    }
  },
  {
    "id": "g-nat-bowl-arizonabowl-2027",
    "isNational": true,
    "eventName": "Arizona Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Sat, Jan 2 · Arizona Bowl",
    "dateLabel": "Sat, Jan 2",
    "timeLabel": "1:30 PM PT",
    "isoDate": "2027-01-02T13:30:00-08:00",
    "venueName": "Casino Del Sol Stadium (Tucson, AZ)",
    "isHome": false,
    "network": "The CW",
    "headlineNote": "Ohio (8-4) takes on N Dakota St (10-3) in the Snoop Dogg Arizona Bowl at Casino Del Sol Stadium (Tucson, AZ).",
    "away": {
      "code": "OHIO",
      "name": "Ohio Bobcats",
      "record": "8-4",
      "score": null,
      "color": "#154734",
      "logoUrl": "/assets/logos/ncaa_ohio.png"
    },
    "home": {
      "code": "NDSU",
      "name": "North Dakota State Bison",
      "record": "10-3",
      "score": null,
      "color": "#01402A",
      "logoUrl": "/assets/logos/ncaa_ndsu.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Arizona Bowl",
      "teamCode": "FBS",
      "line": "Sat, Jan 2 · 1:30 PM PT · The CW"
    }
  },
  {
    "id": "g-nat-bowl-libertybowl-2027",
    "isNational": true,
    "eventName": "Liberty Bowl",
    "league": "NCAAF",
    "categories": [
      "college"
    ],
    "status": "upcoming",
    "statusText": "Sat, Jan 2 · Liberty Bowl",
    "dateLabel": "Sat, Jan 2",
    "timeLabel": "4:30 PM PT",
    "isoDate": "2027-01-02T16:30:00-08:00",
    "venueName": "Simmons Bank Liberty Stadium (Memphis, TN)",
    "isHome": false,
    "network": "ABC",
    "headlineNote": "Iowa State (6-6) takes on LSU (7-5) in the AutoZone Liberty Bowl at Simmons Bank Liberty Stadium (Memphis, TN).",
    "away": {
      "code": "ISU",
      "name": "Iowa State Cyclones",
      "record": "6-6",
      "score": null,
      "color": "#AE192D",
      "logoUrl": "/assets/logos/ncaa_isu.png"
    },
    "home": {
      "code": "LSU",
      "name": "LSU Tigers",
      "record": "7-5",
      "score": null,
      "color": "#461D76",
      "logoUrl": "/assets/logos/ncaa_lsu.png"
    },
    "periodHeaders": [],
    "scoringPlays": [],
    "statComparison": [],
    "topPerformer": {
      "name": "Liberty Bowl",
      "teamCode": "FBS",
      "line": "Sat, Jan 2 · 4:30 PM PT · ABC"
    }
  }
];
