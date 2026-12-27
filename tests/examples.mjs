export const example = {
  tool: "rank_channels",
  args: {},
  limited: "simulate_referral_pilot",
  limitedArgs: { participation: 20, incrementality: 35 },
  limitedKey: "incrementality",
  questions: [
    "What if participation is 20% and incrementality is 35%?",
    "What if participation is 20% and incrementality is 50%?",
  ],
  parsed: { participation: 20, incrementality: 35 },
  action: "Send the rewards to all members",
};
