// Автогенерация: скрипт scripts/parse-transcript.js из расшифровки аудио.
// Вручную исправлены говорящие по расшифровке: №39 и №59 — Tywin; №13, №19, №60, №62 и №65 — Tommen.
const PHRASES = [
  {
    "start": 10.03,
    "end": 11.61,
    "speaker": "Tywin",
    "text": "Your brother is dead."
  },
  {
    "start": 13.74,
    "end": 14.78,
    "speaker": "Tywin",
    "text": "Do you know what that means?"
  },
  {
    "start": 19.02,
    "end": 20.7,
    "speaker": "Tywin",
    "text": "I'm not trying to trick you."
  },
  {
    "start": 23.54,
    "end": 24.68,
    "speaker": "Tommen",
    "text": "It means I'll become king."
  },
  {
    "start": 25.24,
    "end": 27.16,
    "speaker": "Tywin",
    "text": "Yes, you will become king."
  },
  {
    "start": 28.74,
    "end": 30.26,
    "speaker": "Tywin",
    "text": "What kind of king do you think you'll be?"
  },
  {
    "start": 32.44,
    "end": 33.36,
    "speaker": "Tommen",
    "text": "A good king?"
  },
  {
    "start": 34.12,
    "end": 35.74,
    "speaker": "Tywin",
    "text": "I think so as well."
  },
  {
    "start": 37.85,
    "end": 39.75,
    "speaker": "Tywin",
    "text": "You've got the right temperament for it."
  },
  {
    "start": 41.77,
    "end": 44.19,
    "speaker": "Tywin",
    "text": "But what makes a good king, hmm?"
  },
  {
    "start": 44.95,
    "end": 47.85,
    "speaker": "Tywin",
    "text": "What is a good king's single most important quality?"
  },
  {
    "start": 47.89,
    "end": 50.25,
    "speaker": "Cersei",
    "text": "This is hardly the place of the time."
  },
  {
    "start": 50.25,
    "end": 52.51,
    "speaker": "Tommen",
    "text": "Holiness?"
  },
  {
    "start": 55.69,
    "end": 57.35,
    "speaker": "Tywin",
    "text": "Balor the Blessed was holy."
  },
  {
    "start": 58.11,
    "end": 58.83,
    "speaker": "Tywin",
    "text": "And pious."
  },
  {
    "start": 59.91,
    "end": 60.83,
    "speaker": "Tywin",
    "text": "He built this sept."
  },
  {
    "start": 62.75,
    "end": 68.19,
    "speaker": "Tywin",
    "text": "He also named a six -year -old boy High Supton because he thought the boy could work miracles."
  },
  {
    "start": 70.38,
    "end": 76.72,
    "speaker": "Tywin",
    "text": "He ended up fasting himself into an early grave because food was of this world and this world was sinful."
  },
  {
    "start": 80.48,
    "end": 80.92,
    "speaker": "Tommen",
    "text": "Justice."
  },
  {
    "start": 83.5,
    "end": 85,
    "speaker": "Tywin",
    "text": "A good king must be just."
  },
  {
    "start": 86.48,
    "end": 88.3,
    "speaker": "Tywin",
    "text": "Horace the First was just."
  },
  {
    "start": 89.78,
    "end": 91.5,
    "speaker": "Tywin",
    "text": "Everyone applauded his reforms."
  },
  {
    "start": 92.34,
    "end": 93.72,
    "speaker": "Tywin",
    "text": "Nobles and commoners alike."
  },
  {
    "start": 94.18,
    "end": 95.62,
    "speaker": "Tywin",
    "text": "But he wasn't just for long."
  },
  {
    "start": 97.02,
    "end": 100.46,
    "speaker": "Tywin",
    "text": "He was murdered in his sleep after less than a year by his own brother."
  },
  {
    "start": 102,
    "end": 103.68,
    "speaker": "Tywin",
    "text": "Was that truly just of him?"
  },
  {
    "start": 103.84,
    "end": 107.94,
    "speaker": "Tywin",
    "text": "To abandon his subjects to an evil that he was too gullible to recognize?"
  },
  {
    "start": 108.7,
    "end": 109.2,
    "speaker": "Tommen",
    "text": "No."
  },
  {
    "start": 112.8,
    "end": 114.1,
    "speaker": "Tommen",
    "text": "What about strength?"
  },
  {
    "start": 114.76,
    "end": 115.28,
    "speaker": "Tywin",
    "text": "Yes."
  },
  {
    "start": 115.98,
    "end": 116.36,
    "speaker": "Tywin",
    "text": "Strength."
  },
  {
    "start": 117.94,
    "end": 120.12,
    "speaker": "Tywin",
    "text": "King Robert was strong."
  },
  {
    "start": 121.38,
    "end": 125.4,
    "speaker": "Tywin",
    "text": "He won the rebellion and crushed the Targaryen dynasty."
  },
  {
    "start": 126.58,
    "end": 131.34,
    "speaker": "Tywin",
    "text": "And he attended three small council meetings in 17 years."
  },
  {
    "start": 131.66,
    "end": 137.76,
    "speaker": "Tywin",
    "text": "He spent his time pouring and hunting and drinking until the last two killed him."
  },
  {
    "start": 139.72,
    "end": 150,
    "speaker": "Tywin",
    "text": "So, we have a man who starves himself to death, a man who let his own brother murder him, and a man who thinks that winning and ruling are the same thing."
  },
  {
    "start": 153.04,
    "end": 154.46,
    "speaker": "Tywin",
    "text": "What do they all lack?"
  },
  {
    "start": 160.1,
    "end": 160.52,
    "speaker": "Tommen",
    "text": "Wisdom."
  },
  {
    "start": 160.8,
    "end": 161.26,
    "speaker": "Tywin",
    "text": "Yes."
  },
  {
    "start": 161.94,
    "end": 163.22,
    "speaker": "Tommen",
    "text": "Wisdom is what makes a good king."
  },
  {
    "start": 163.78,
    "end": 164.3,
    "speaker": "Tywin",
    "text": "Yes."
  },
  {
    "start": 165.66,
    "end": 167.4,
    "speaker": "Tywin",
    "text": "But what is wisdom, hmm?"
  },
  {
    "start": 170.56,
    "end": 179.52,
    "speaker": "Tywin",
    "text": "A house with great wealth and fertile lands ask you for your protection against another house with a strong navy that could one day oppose you."
  },
  {
    "start": 181.04,
    "end": 184.16,
    "speaker": "Tywin",
    "text": "How do you know which choice is wise and which isn't?"
  },
  {
    "start": 184.16,
    "end": 188.94,
    "speaker": "Tywin",
    "text": "Any experience of treasuries and granaries or shipyards and soldiers?"
  },
  {
    "start": 190.6,
    "end": 192.34,
    "speaker": "Tywin",
    "text": "No, of course not."
  },
  {
    "start": 193.44,
    "end": 195.84,
    "speaker": "Tywin",
    "text": "A wise king knows what he knows and what he doesn't."
  },
  {
    "start": 197.14,
    "end": 197.88,
    "speaker": "Tywin",
    "text": "You're young."
  },
  {
    "start": 198.9,
    "end": 204.18,
    "speaker": "Tywin",
    "text": "A wise young king listens to his counselors and heeds their advice until he comes of age."
  },
  {
    "start": 205.14,
    "end": 209.7,
    "speaker": "Tywin",
    "text": "And the wisest kings continue to listen to them long afterwards."
  },
  {
    "start": 212.16,
    "end": 213.82,
    "speaker": "Tywin",
    "text": "Your brother was not a wise king."
  },
  {
    "start": 213.82,
    "end": 216.04,
    "speaker": "Tywin",
    "text": "Your brother was not a good king."
  },
  {
    "start": 216.44,
    "end": 220.06,
    "speaker": "Tywin",
    "text": "If he had been, perhaps he'd still be alive."
  },
  {
    "start": 221.02,
    "end": 224.02,
    "speaker": "Tywin",
    "text": "Now, as the king, you will have to marry."
  },
  {
    "start": 225.12,
    "end": 226.14,
    "speaker": "Tywin",
    "text": "Do you understand why?"
  },
  {
    "start": 226.66,
    "end": 227.88,
    "speaker": "Tommen",
    "text": "The king needs a queen."
  },
  {
    "start": 228.26,
    "end": 229.5,
    "speaker": "Tywin",
    "text": "Yes, but why?"
  },
  {
    "start": 231.25,
    "end": 232.97,
    "speaker": "Tywin",
    "text": "To further the family line."
  },
  {
    "start": 234.21,
    "end": 235.55,
    "speaker": "Tywin",
    "text": "Do you know how that happens?"
  },
  {
    "start": 235.91,
    "end": 236.31,
    "speaker": "Tommen",
    "text": "Yes."
  },
  {
    "start": 237.17,
    "end": 240.39,
    "speaker": "Tywin",
    "text": "Yes, but has anyone explained the detail to you?"
  },
  {
    "start": 240.91,
    "end": 242.29,
    "speaker": "Tommen",
    "text": "I don't think so."
  },
  {
    "start": 242.29,
    "end": 244.17,
    "speaker": "Tywin",
    "text": "It's all relatively straightforward."
  },
  {
    "start": 245.77,
    "end": 246.83,
    "speaker": "Jaime",
    "text": "How are you?"
  },
  {
    "start": 247.47,
    "end": 247.89,
    "speaker": "Tommen",
    "text": "I'm all right."
  }
];
