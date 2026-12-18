export const dataRefbox = {
  MulticastRefbox: "224.16.32.1",
};

export const broadcastCommands = new Set([
  "START",
  "STOP",
  "DROP_BALL",
  "HALF_TIME",
  "END_GAME",
  "GAME_OVER",
  "PARK",
  "FIRST_HALF",
  "SECOND_HALF",
  "FIRST_HALF_OVERTIME",
  "SECOND_HALF_OVERTIME",
  "RESET",
  "m",
  "M",
  "r",
]);

export const customCommads = new Set(["m", "M", "r"]);

export const targetedCommands = new Set([
  "WELCOME",
  "KICKOFF",
  "FREEKICK",
  "GOALKICK",
  "THROWIN",
  "CORNER",
  "PENALTY",
  "GOAL",
  "SUBGOAL",
  "REPAIR",
  "YELLOW_CARD",
  "DOUBLE_YELLOW",
  "RED_CARD",
  "SUBSTITUTION",
  "IS_ALIVE",
  "m",
  "M",
  "r",
]);
