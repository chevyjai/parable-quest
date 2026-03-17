// Parable Quest — Story Content
// NPC dialogue and choices for the overworld RPG

const CHARACTERS = {
  narrator: { name: "...", color: "#9ca3af" },
  master: { name: "The Master", color: "#d4af37" },
  you: { name: "You", color: "#60a5fa" },
  tobias: { name: "Tobias", color: "#d97706" },
  miriam: { name: "Miriam", color: "#84cc16" },
  hannah: { name: "Hannah", color: "#a78bfa" },
  marcus: { name: "Marcus", color: "#ef4444" },
  elder: { name: "Village Elder", color: "#a3a33a" },
  messenger: { name: "Messenger", color: "#60a5fa" },
  trader: { name: "Phoenician Trader", color: "#2dd4bf" }
};

// Dialogue trees triggered by NPC interaction
const DIALOGUES = {
  // INTRO - Master gives you the talents
  intro: {
    lines: [
      { char: "master", text: "Ah, there you are. Come closer." },
      { char: "master", text: "I am departing on a long journey across the sea." },
      { char: "master", text: "I entrust these to you — five talents of gold." },
      { char: "master", text: "That is a fortune. Steward them well." },
      { char: "you", text: "I will, my lord. You can count on me." },
      { char: "master", text: "We shall see. I will return... eventually." },
      { char: "narrator", text: "The master departs. Head south to the village." },
    ],
    onComplete: () => {
      Engine.exitUnlocked = true;
      Engine.npcs = Engine.npcs.filter(n => n.id !== 'master');
    }
  },

  // SEASON 1 — Tobias the merchant
  season1_tobias: {
    lines: [
      { char: "tobias", text: "Friend! I lead a trade caravan to Damascus." },
      { char: "tobias", text: "Spices, silk, cedar wood — huge profits." },
      { char: "tobias", text: "Two talents would secure your share." },
      { char: "tobias", text: "What do you say?" },
    ],
    choices: [
      {
        id: "1a", text: "Invest in the caravan", hint: "Bold risk, great reward",
        effects: { talents: 2, faith: 1, impact: 0 },
        outcome: [
          { char: "you", text: "You have a deal. Here are two talents." },
          { char: "tobias", text: "You won't regret this, friend!" },
          { char: "narrator", text: "Weeks later... the caravan profits arrive!" },
          { char: "narrator", text: "Head south to continue your journey." },
        ]
      },
      {
        id: "1b", text: "Decline — talk to Miriam", hint: "Check the farm first",
        effects: { talents: 0, faith: 0, impact: 0 },
        outcome: [
          { char: "you", text: "Let me think about it..." },
          { char: "tobias", text: "Don't wait too long. The caravan leaves soon." },
        ]
      },
      {
        id: "1c", text: "Bury the gold instead", hint: "No risk, no growth",
        effects: { talents: 0, faith: -2, impact: 0 },
        outcome: [
          { char: "you", text: "I'll keep the gold safe. Buried underground." },
          { char: "tobias", text: "Your choice... but opportunity doesn't wait." },
          { char: "narrator", text: "You bury the gold in your courtyard." },
          { char: "you", text: "...so why do I feel so uneasy?" },
          { char: "narrator", text: "Head south to continue." },
        ]
      }
    ]
  },

  // SEASON 1 — Miriam the farmer
  season1_miriam: {
    lines: [
      { char: "miriam", text: "Excuse me... I tend a small olive farm." },
      { char: "miriam", text: "If you could lend me just one talent..." },
      { char: "miriam", text: "I could expand my grove. I'd repay you." },
    ],
    choices: [
      {
        id: "1b_miriam", text: "Help Miriam's farm", hint: "Modest, steady, kind",
        effects: { talents: 0, faith: 1, impact: 2 },
        outcome: [
          { char: "you", text: "Take this talent. Grow your grove." },
          { char: "miriam", text: "God bless you... I will repay every coin." },
          { char: "narrator", text: "Her olive grove flourishes over the months." },
          { char: "narrator", text: "Head south to continue." },
        ]
      },
      {
        id: "1b_decline", text: "Sorry, I can't help", hint: "Keep your gold",
        effects: { talents: 0, faith: -1, impact: -1 },
        outcome: [
          { char: "you", text: "I'm sorry. I need to keep these safe." },
          { char: "miriam", text: "I understand..." },
        ]
      }
    ]
  },

  // SEASON 2 — Hannah the widow
  season2_hannah: {
    lines: [
      { char: "hannah", text: "P-please... we have walked three days..." },
      { char: "hannah", text: "My children... they have nothing." },
      { char: "you", text: "One talent could feed them for months..." },
      { char: "you", text: "But every talent spent is one less for the master." },
    ],
    choices: [
      {
        id: "2a", text: "Give 1 talent", hint: "Generous sacrifice",
        effects: { talents: -1, faith: 2, impact: 3 },
        outcome: [
          { char: "you", text: "Here. Take this. Feed your children." },
          { char: "hannah", text: "Thank you... thank you..." },
          { char: "narrator", text: "The children smile for the first time in days." },
          { char: "narrator", text: "Word of your generosity spreads. Head south." },
        ]
      },
      {
        id: "2b", text: "Offer her work", hint: "Practical, dignified",
        effects: { talents: 0, faith: 1, impact: 1 },
        outcome: [
          { char: "you", text: "I can offer you work instead." },
          { char: "hannah", text: "...I accept. Thank you." },
          { char: "narrator", text: "She proves tireless. Dignity, not charity." },
          { char: "narrator", text: "Head south to continue." },
        ]
      },
      {
        id: "2c", text: "Turn her away", hint: "Protect the gold",
        effects: { talents: 0, faith: -2, impact: -2 },
        outcome: [
          { char: "you", text: "I'm sorry. These aren't mine to give." },
          { char: "narrator", text: "Hannah gathers her children and leaves." },
          { char: "you", text: "...I can't sleep. Her face haunts me." },
          { char: "narrator", text: "Head south to continue." },
        ]
      }
    ]
  },

  // SEASON 3 — Marcus the tax collector
  season3_marcus: {
    lines: [
      { char: "marcus", text: "I know your master left you wealth." },
      { char: "marcus", text: "Pay me one talent. I'll assign you the eastern tax route." },
      { char: "marcus", text: "You'll make it back threefold. Guaranteed." },
      { char: "you", text: "That's... a bribe." },
      { char: "marcus", text: "That's business." },
    ],
    choices: [
      {
        id: "3a", text: "Pay the bribe", hint: "Profit, but corrupt",
        effects: { talents: 2, faith: -3, impact: -1 },
        outcome: [
          { char: "you", text: "...fine. Here's the talent." },
          { char: "marcus", text: "Smart man." },
          { char: "narrator", text: "The tax route delivers three talents. But..." },
          { char: "you", text: "The gold feels heavy in a different way." },
          { char: "narrator", text: "Head south to continue." },
        ]
      },
      {
        id: "3b", text: "Report Marcus", hint: "Righteous but risky",
        effects: { talents: -1, faith: 3, impact: 2 },
        outcome: [
          { char: "you", text: "I will not buy what should be just." },
          { char: "marcus", text: "...you'll regret this." },
          { char: "narrator", text: "You report him. He retaliates — you lose goods." },
          { char: "narrator", text: "But the village remembers your courage." },
          { char: "narrator", text: "Head south to continue." },
        ]
      },
      {
        id: "3c", text: "Walk away quietly", hint: "Avoid trouble",
        effects: { talents: 0, faith: -1, impact: -1 },
        outcome: [
          { char: "you", text: "Not interested." },
          { char: "narrator", text: "The corruption continues without you." },
          { char: "you", text: "Sometimes doing nothing is its own failure." },
          { char: "narrator", text: "Head south." },
        ]
      }
    ]
  },

  // SEASON 4 — Village Elder
  season4_elder: {
    lines: [
      { char: "elder", text: "The storm destroyed our marketplace." },
      { char: "elder", text: "You are one of the few with means." },
      { char: "elder", text: "Two talents could rebuild it entirely." },
      { char: "elder", text: "One talent would repair the essentials." },
    ],
    choices: [
      {
        id: "4a", text: "Rebuild it all (2 gold)", hint: "Major sacrifice, transforms village",
        effects: { talents: -1, faith: 2, impact: 4 },
        outcome: [
          { char: "you", text: "I'll fund the full rebuild." },
          { char: "elder", text: "Bless you. The village won't forget this." },
          { char: "narrator", text: "The marketplace reopens — better than before." },
          { char: "narrator", text: "Head south to the harbor." },
        ]
      },
      {
        id: "4b", text: "Essential repairs (1 gold)", hint: "Help where it counts",
        effects: { talents: -1, faith: 1, impact: 2 },
        outcome: [
          { char: "you", text: "I can cover the most urgent repairs." },
          { char: "elder", text: "It's enough to survive. Thank you." },
          { char: "narrator", text: "Head south to the harbor." },
        ]
      },
      {
        id: "4c", text: "Protect your gold", hint: "The master returns soon",
        effects: { talents: 0, faith: -2, impact: -3 },
        outcome: [
          { char: "you", text: "The master returns soon. I need the gold." },
          { char: "narrator", text: "The village recovers without you. Lives are lost." },
          { char: "narrator", text: "Head south to the harbor." },
        ]
      }
    ]
  },

  // SEASON 5 — Messenger
  season5_messenger: {
    lines: [
      { char: "messenger", text: "Your master's ship has been sighted!" },
      { char: "messenger", text: "He arrives within the week!" },
      { char: "you", text: "The day of reckoning is near..." },
      { char: "narrator", text: "Talk to the Phoenician trader at the dock." },
    ]
  },

  // SEASON 5 — Trader at the dock
  season5_trader: {
    lines: [
      { char: "trader", text: "Passage for goods on my ship to Rome." },
      { char: "trader", text: "Extraordinary profits. But no guarantees." },
      { char: "you", text: "One last chance to grow what I have..." },
    ],
    choices: [
      {
        id: "5a", text: "Risk it — overseas trade", hint: "All or nothing",
        effects: { talents: 4, faith: 1, impact: 0 },
        requiresMinTalents: 1,
        outcome: [
          { char: "you", text: "Load my wealth onto your ship." },
          { char: "narrator", text: "Days of agony follow..." },
          { char: "narrator", text: "Then — the ship returns! Profits doubled!" },
          { char: "narrator", text: "The master arrives tomorrow..." },
        ]
      },
      {
        id: "5b", text: "Modest local investment", hint: "Faithful, not flashy",
        effects: { talents: 1, faith: 1, impact: 1 },
        outcome: [
          { char: "you", text: "I'll invest locally. Grain, oil, wool." },
          { char: "narrator", text: "Modest but honest returns." },
          { char: "narrator", text: "The master arrives tomorrow..." },
        ]
      },
      {
        id: "5c", text: "Change nothing. Wait.", hint: "Present what you have",
        effects: { talents: 0, faith: -1, impact: 0 },
        outcome: [
          { char: "narrator", text: "You wrap your talents. Sweep your home. Wait." },
          { char: "you", text: "Was 'in order' really what he asked for?" },
          { char: "narrator", text: "The master arrives tomorrow..." },
        ]
      }
    ]
  },

  // FINALE — Master returns
  finale: {
    lines: [
      { char: "master", text: "I have returned." },
      { char: "master", text: "Now then... give me an account." },
      { char: "you", text: "My lord, here is what I did with your gold..." },
    ],
    onComplete: () => {
      // Calculate and show ending
      const ending = Engine.calculateEnding();

      // Play ending dialogue then show ending screen
      Engine.playDialogue(ending.dialogue, () => {
        Engine.showEnding(ending);
      });
    }
  }
};

// Ending data (kept from previous version)
const STORY = {
  endings: [
    {
      id: "faithful",
      title: "Well Done, Good and Faithful Servant",
      check: (s) => s.talents >= 6 && s.faith >= 3 && s.impact >= 3,
      dialogue: [
        { char: "master", text: "You multiplied my gold..." },
        { char: "master", text: "But more than that — you built something." },
        { char: "master", text: "Well done, good and faithful servant." },
        { char: "master", text: "Enter into the joy of your master." },
      ],
      reflection: {
        scripture: "His master said to him, 'Well done, good and faithful servant. You have been faithful over a little; I will set you over much. Enter into the joy of your master.'\n— Matthew 25:21 (ESV)",
        thought: "True stewardship isn't about playing it safe — it's about faithful action. God entrusts us with gifts not to bury them in fear, but to invest them boldly for His kingdom."
      }
    },
    {
      id: "shrewd",
      title: "The Shrewd Steward",
      check: (s) => s.talents >= 6 && (s.faith < 3 || s.impact < 3),
      dialogue: [
        { char: "master", text: "Impressive. You've multiplied my wealth." },
        { char: "master", text: "But tell me..." },
        { char: "master", text: "What else did you multiply?" },
        { char: "narrator", text: "The silence is heavier than any gold." },
      ],
      reflection: {
        scripture: "For what does it profit a man to gain the whole world and forfeit his soul?\n— Mark 8:36 (ESV)",
        thought: "Wealth without compassion is incomplete stewardship. God measures faithfulness not just in returns, but in righteousness."
      }
    },
    {
      id: "compassionate",
      title: "The Compassionate Heart",
      check: (s) => s.talents < 6 && (s.faith >= 3 || s.impact >= 3),
      dialogue: [
        { char: "narrator", text: "The master counts the talents. Fewer than he left." },
        { char: "narrator", text: "But the village speaks of your courage and generosity." },
        { char: "master", text: "The gold was never the point." },
        { char: "master", text: "Your treasure is stored where no thief can reach." },
      ],
      reflection: {
        scripture: "Do not lay up for yourselves treasures on earth... but lay up for yourselves treasures in heaven.\n— Matthew 6:19-20 (ESV)",
        thought: "Sometimes faithful stewardship looks like letting go. God sees the heart behind the hands."
      }
    },
    {
      id: "buried",
      title: "The Buried Talent",
      check: (s) => true,
      dialogue: [
        { char: "master", text: "I gave you five talents." },
        { char: "master", text: "And you return to me... five talents." },
        { char: "master", text: "You were afraid." },
        { char: "master", text: "You wicked, lazy servant." },
      ],
      reflection: {
        scripture: "For to everyone who has will more be given... But from the one who has not, even what he has will be taken away.\n— Matthew 25:29 (ESV)",
        thought: "Fear is the enemy of faithfulness. The buried life is the wasted life. God doesn't ask us to be perfect — He asks us to step out and trust."
      }
    }
  ]
};
