import type { Level, Mode, Reaction, ReportReason, SignInWay } from '@sudoku/model';

import type * as es from '../es';
import { count, list, numeral } from './formats';

export const LEVELS: Record<Level, string> = {
  beginner: 'Beginner',
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  expert: 'Expert',
  master: 'Master',
};

export const LEVEL_DETAILS: Record<Level, string> = {
  beginner: 'One gap left in each block',
  easy: 'Rows, columns and crossing out',
  medium: 'Pairs, triples and lines',
  hard: 'X-Wings, skyscrapers and quads',
  expert: 'Chains and fish',
  master: 'Alternating chains',
};

export const MODES: Record<Mode, string> = {
  race: 'Race',
  sprint: 'Sprint',
  duel: 'Duel',
  conquest: 'Conquest',
  lines: 'Tic-tac-toe',
  survival: 'Survival',
  coop: 'Co-op',
};

export const MODE_DETAILS: Record<Mode, string> = {
  race: 'A board each. The first to fill it wins.',
  sprint: 'Three minutes. Whoever solves the most cells wins.',
  duel: 'One on one. Every correct digit pulls the rope, and hard ones pull more.',
  conquest: 'One board for all. Each cell belongs to whoever solves it.',
  lines: 'Win three blocks in a line.',
  survival: 'Every so often, whoever is last is out.',
  coop: 'Everyone together on one board.',
};

export const REACTIONS: Record<Reaction, { face: string; name: string }> = {
  clap: { face: '👏', name: 'Applause' },
  fire: { face: '🔥', name: 'Fire' },
  laugh: { face: '😂', name: 'Laughter' },
  wow: { face: '😮', name: 'Wow' },
  cry: { face: '😭', name: 'Tears' },
  hurry: { face: '⏳', name: 'Hurry up' },
};

export const REPORTS: Record<ReportReason, string> = {
  abuse: 'Insults or harassment',
  name: 'Offensive name',
  spam: 'Spams the chat',
  cheating: 'Cheats',
  other: 'Something else',
};

export const WAYS: Record<SignInWay, string> = {
  google: 'Google',
  apple: 'Apple',
  email: 'Email',
};

const CODE_PROBLEMS: Record<string, string> = {
  INVALID_OTP: 'That is not the code. Try again.',
  OTP_EXPIRED: 'That code has expired. Ask for another.',
  TOO_MANY_ATTEMPTS: 'Too many tries. Ask for another code.',
  INVALID_EMAIL: 'That email does not look right.',
};

const TOO_MANY_REQUESTS = 429;

export const codeProblem: typeof es.codeProblem = ({ status, code }) => {
  if (status === TOO_MANY_REQUESTS) return 'Too many tries. Wait a minute.';
  return CODE_PROBLEMS[code] ?? text.notOpened;
};

export const COPY_LABELS: typeof es.COPY_LABELS = {
  done: 'Copied',
  failed: 'Could not copy',
};

export const text: typeof es.text = {
  description: 'Sudokus graded by how hard they are to solve.',
  newGame: 'New game',
  mistakeLimit: 'Mistake limit',
  limit: (limit) => (limit === null ? 'No limit' : count(limit, 'mistake', 'mistakes')),
  daily: 'Daily sudoku',
  dailyShort: 'Daily',
  dailyState: (isDone, streak) =>
    ['Daily sudoku', isDone && 'solved', streak > 1 && `${streak} day streak`]
      .filter(Boolean)
      .join(', '),
  streak: (days) => (days > 1 ? `${days} days in a row.` : 'There is another one tomorrow.'),
  shareResult: 'Share',
  copyResult: 'Copy result',
  hint: 'Hint',
  hintsLeft: (left) => (left === 0 ? 'No hints' : count(left, 'hint', 'hints')),
  notes: 'Notes',
  notesTip: 'Hold Shift and press a digit to take a single note.',
  autoNotes: 'Auto notes',
  autoNotesShort: 'Auto',
  autoNotesTip: 'Notes the digits that fit in each empty cell.',
  erase: 'Erase',
  undo: 'Undo',
  redo: 'Redo',
  pause: 'Pause',
  resume: 'Resume',
  close: 'Close',
  board: 'Board',
  tools: 'Tools',
  digits: 'Digits',
  playAnother: 'Another game',
  retry: 'Try again',
  won: 'Solved',
  lost: 'So close',
  remaining: (cells) => `${count(cells, 'cell', 'cells')} left`,
  mistakes: (made, limit) => {
    if (made === 0) return 'No mistakes';
    return limit === null ? count(made, 'mistake', 'mistakes') : `${made} of ${limit} mistakes`;
  },
  summary: (mistakes, hints) => {
    if (mistakes === 0 && hints === 0) return 'No mistakes and no hints';
    if (hints === 0) return `${count(mistakes, 'mistake', 'mistakes')} and no hints`;
    if (mistakes === 0) return `No mistakes and ${count(hints, 'hint', 'hints')}`;
    return `${count(mistakes, 'mistake', 'mistakes')} and ${count(hints, 'hint', 'hints')}`;
  },
  outOfMistakes: (mistakes, left) =>
    `${count(mistakes, 'mistake', 'mistakes')} and ${count(left, 'empty cell', 'empty cells')}`,
  score: ({ total, multiplier, climb }, counting, isRecord) => {
    const points = count(total, 'point', 'points');
    if (!counting) return isRecord ? `${points}, a record` : points;
    const next = climb ? `, ${climb.needed - climb.taken} to go for ×${multiplier + 1}` : '';
    return `${points}, streak ×${multiplier}${next}`;
  },
  record: 'Record',
  progress: (solved, total) => `${solved} / ${total}`,
  recordIn: (level) => `Your record on ${LEVELS[level]}`,
  bestIn: (level, best) => `Your record on ${LEVELS[level]}: ${numeral(best)}`,
  earned: ({ digits, time }, best = null) => {
    const parts =
      time > 0
        ? `${numeral(digits)} points for digits and ${numeral(time)} for time.`
        : `${count(digits, 'point', 'points')} for digits.`;
    return best === null ? parts : `${parts} Your record: ${numeral(best)}.`;
  },
  title: 'Enneada',
  settings: 'Settings',
  appearance: 'Look',
  themes: { light: 'Light', dark: 'Dark' },
  toTheme: { light: 'Switch to light', dark: 'Switch to dark' },
  language: 'Language',
  languages: { es: 'Español', en: 'English' },
  speak: { es: 'Leer en español', en: 'Read in English' },
  halfway: (level: string) => `${level}, halfway`,
  renew: 'Leave it and start another',
  sound: 'Sound',
  music: 'Music',
  effects: 'Effects',
  mute: 'Mute',
  unmute: 'Turn the sound on',
  startWithNotes: 'Auto notes at the start',
  privacy: 'Privacy',
  home: 'Home',
  play: 'Play',
  alone: 'Solo',
  online: 'Online',
  friends: 'Friends',
  moreWays: 'More ways to play',
  levels: 'Levels',
  playingAs: 'Playing as',
  searching: 'Searching',
  codeAdvice: 'Six digits. You get them from whoever created the room.',
  seatsTaken: (players: number, seats: number) => `${players} of ${seats}`,
  askLeave: 'Leave the game?',
  leavingIsFinal: 'You will not be able to come back to it.',
  stay: 'Keep playing',
  leave: 'Leave',
  noAccounts: 'Accounts are not available',
  onlineStaysOpen: 'You can play alone or online without one.',
  createRoom: 'Create a room',
  haveCode: 'I have a code',
  withCode: 'With a code',
  roomCode: 'Room code',
  yes: 'Yes',
  changeName: 'Change name',
  editName: 'Tap the name to change it.',
  noAccountYet: 'No account yet',
  enterWith: (way) => `Sign in with ${WAYS[way]}`,
  keepAccount: 'Keep my account',
  askDelete: 'Delete your account?',
  cannotUndo: 'This cannot be undone.',
  paste: 'Paste',
  pasteCode: 'Paste the code',
  copyNumber: 'Copy your number',
  seatsForFriends: 'Places for your friends',
  playWithoutAccount: 'Play online without an account',
  solvedStat: 'Solved',
  streakStat: 'Days in a row',
  pointsColumn: 'Points',
  timeColumn: 'Time',
  winsColumn: (mode) => (mode === 'solo' ? 'Solved' : 'Won'),
  yourName: 'Your name',
  continueGame: 'Resume your game',
  no: 'No',
  tryAgain: 'Try again',
  notOpened: 'Could not connect. Try again.',

  playSolo: 'Play solo',
  mistakesStat: (mistakes) => (mistakes === 1 ? 'Mistake' : 'Mistakes'),
  hintsStat: (hints) => (hints === 1 ? 'Hint' : 'Hints'),
  yourFriends: 'Your friends',
  addFriend: 'Add a friend',
  addAdvice: 'Share your number or add someone with theirs.',
  typeTheirs: 'Type the number of whoever you want to add.',
  yourNumber: 'Your number',
  theirNumber: 'Their number',
  addMe: 'Add me on Enneada',
  sendRequest: 'Send request',
  digitsLeft: (digits) => (digits === 1 ? 'One digit left' : `${digits} digits left`),
  send: 'Send',
  fromLink: 'This is the number of whoever sent you the link.',
  friendsNeedAccount: 'With an account you can add friends and invite them to your rooms.',
  linkNeedsAccount: 'Sign in to add whoever sent you the link.',
  noFriends: 'No friends yet',
  onlineNow: (friends) => `${friends} online`,
  nameless: 'No name',
  personStatus: ({ bond, isOnline }) => {
    if (bond === 'asks') return 'Wants to add you';
    if (bond === 'asked') return 'Pending';
    return isOnline ? 'Online' : 'Offline';
  },
  aboutPerson: ({ bond, isOnline }, name) => {
    if (bond === 'asks') return `${name} wants to add you.`;
    if (bond === 'asked') return `${name} has not accepted your request yet.`;
    return isOnline ? `${name} is online.` : `${name} is not online now.`;
  },
  declinePerson: (name) => `Decline ${name}`,
  requestSent: (name) => `Request sent to ${name}.`,
  nowFriends: (name) => `You and ${name} are now friends.`,
  alreadyAdded: 'This person was already on your list.',
  numberUnknown: 'Nobody has that number.',
  numberIsYours: 'That is your own number.',
  accept: 'Accept',
  acceptPerson: (name) => `Accept ${name}`,
  decline: 'Decline',
  invite: 'Invite',
  invitePerson: (name) => `Invite ${name}`,
  inviteSent: 'Invitation sent',
  inviteFriends: 'Invite friends',
  remove: 'Remove',
  cancelRequest: 'Cancel request',
  askRemove: (name) => `Remove ${name} from your friends?`,
  invitesYou: (name) => `${name} invites you to their room`,
  notNow: 'Not now',
  pendingRequests: (requests) => count(requests, 'request', 'requests'),

  account: 'Your account',
  signIn: 'Sign in',
  hello: 'Hello',
  chooseName: 'What name should others see?',
  whoSeesName: 'Your friends and whoever plays with you will see it. You can change it any time.',
  useName: 'Use this name',
  whyAccount: 'To have friends and keep your records.',
  notSignedIn: 'Could not sign in. Try again.',
  openingAccount: 'Opening your account',
  codeByEmail: 'We send you a code. No passwords.',
  askEmail: 'What is your email?',
  yourEmail: 'Your email',
  sendCode: 'Send code',
  askCode: 'Type the code',
  codeSent: (email) => `We sent it to ${email}`,
  emailCode: 'Code from the email',
  changeEmail: 'Change email',
  sendAnother: 'Send another',
  back: 'Back',
  signOut: 'Sign out',
  deleteAccount: 'Delete account',
  deletesEverything: 'Your account, your results and your friends are deleted.',
  deleteForever: 'Delete forever',
  cancel: 'Cancel',
  records: 'Records',
  wins: (won, mode) => `${numeral(won)} ${mode === 'solo' ? 'solved' : 'won'}`,
  allWins: (won, mode) => `${text.wins(won, mode)} in all`,
  bestScores: 'Your best points. With an account, your times too.',
  unplayed: 'Not played',

  replay: 'Review',
  solvedOf: (solved, total) => `${solved} of ${total} cells`,
  paused: 'Paused',
  review: 'Review',
  leaveReview: 'Leave the review',
  timeline: 'Moment of the game',
  playReplay: 'Watch the game',
  pauseReplay: 'Stop',
  moments: 'Moments',
  noMoments: 'Never stuck.',
  stalled: (lasted) => `${lasted} stuck`,
  turningPoint: 'Turning point',
  move: ({ points, multiplier }, name) =>
    [name, `+${numeral(points * multiplier)}`].filter(Boolean).join(', '),
  speed: (speed) => `Speed ×${speed}`,

  room: 'Room',
  askName: 'What is your name?',
  invited: (code) => `Room ${code}`,
  enter: 'Enter',
  shareLink: 'Share link',
  copyLink: 'Copy link',
  copyCode: 'Copy code',
  share: 'Anyone with the code or the link can come in.',
  mode: 'Mode',
  level: 'Level',
  players: 'Players',
  isWaitingYou: (name) => `${name} is waiting for you.`,
  inviteToRoom: 'Invite to the room',
  inRoom: 'In the room',
  hosting: 'Host',
  isReady: 'Ready',
  isPending: 'Not yet',
  offline: 'No connection',
  joinTeam: (name) => `Team up with ${name}`,
  pairAdvice: 'Tap someone to join their team.',
  goAlone: 'Go it alone',
  start: 'Start',
  ready: 'I’m ready',
  notReady: 'Not yet',
  duelInTeams: 'Two teams. Every correct digit pulls the rope, and hard ones pull more.',
  needsRivals: 'You need a rival',
  waitingFor: (names) => `Waiting for ${names.length === 1 ? names[0] : names.length}`,
  waitingForHost: (name) => `${name} starts the game.`,
  leaveRoom: 'Leave the room',

  playersIn: (players) => count(players, 'player', 'players'),
  befriend: 'Add as a friend',
  befriendWithAccount: 'You need to sign in first.',
  playsAsGuest: 'Plays without an account.',
  acceptFriend: 'Accept as a friend',
  friendAsked: 'Request sent',
  areFriends: 'Already your friend',
  passHost: 'Make host',
  leads: 'Now hosts the room',
  youLead: 'You host the room now',
  kick: 'Kick out of the room',
  kickNow: 'Kick out',
  askKick: (name) => `Kick ${name} out?`,
  kickIsFinal: 'They leave right now and cannot come back to this room.',
  report: 'Report',
  reportWhyThem: (name) => `What happened with ${name}?`,
  reportDetails: 'Tell us more, if you like',
  sendReport: 'Send report',
  reportSent: 'Report sent',
  reportThanks: 'Report sent. We will read it and see what to do. Thanks for telling us.',
  reportFailed: (contact) => `It could not be sent. Write to us at ${contact}.`,

  chat: 'Chat',
  unreadChat: (lines) => `Chat, ${count(lines, 'new message', 'new messages')}`,
  reactions: 'Reactions',
  message: 'Message',
  writeMessage: 'Write something',
  nothingSaid: 'Nobody has written yet.',
  tooFast: 'Too fast. Wait a moment.',

  findMatch: 'Find a match',
  lookingFor: 'Looking for someone who wants to play the same.',
  nobodyYet: 'Nobody else wants this right now. You start as soon as someone joins.',
  startsSoon: (seconds) =>
    seconds > 0 ? `Starts in ${seconds} s. More people can still join.` : 'Starting now.',
  rival: 'Opponent',
  stopSearching: 'Stop looking',
  searchAnother: 'Find another',

  position: (place, sides) => `Place ${place} of ${sides}`,
  points: (points) => count(points, 'point', 'points'),
  total: ({ total, time }) =>
    `${count(total, 'point', 'points')}${time > 0 ? `, ${numeral(time)} for time` : ''}`,
  pointsUnit: (points) => (points === 1 ? 'point' : 'points'),
  blocks: (blocks) => count(blocks, 'block', 'blocks'),
  lead: (points) => {
    if (points === 0) return 'Tied';
    return points > 0 ? `Winning by ${points}` : `Losing by ${-points}`;
  },
  rope: 'Rope',
  you: 'You',
  cutIn: (time) => `Cut in ${time}`,
  inDanger: 'You are last',
  eliminated: 'Out',
  keepWatching: (place, sides) => `You came ${place} of ${sides}. You can stay and watch.`,
  frozen: 'Frozen',
  seconds: (seconds) => `${seconds} s`,
  ping: 'Point it out',
  rivals: 'Rivals',
  team: 'Team',
  gaveUp: 'Left',
  startsIn: (seconds) => `Starts in ${seconds}`,

  victory: 'You win',
  teamVictory: 'Your team wins',
  coopVictory: 'Solved together',
  coopAbandoned: 'Game over',
  defeat: (name) => `${name} wins`,
  teamDefeat: (names) => `${names} win`,
  tie: 'It’s a tie',
  wonBy: (points) => `By ${count(points, 'point', 'points')}`,
  yourCells: (cells) => `${count(cells, 'cell of yours', 'cells of yours')}`,
  wantsAnother: 'Wants a rematch',
  placeNow: (place, sides) => `You are ${place} of ${sides}`,
  standings: 'Standings',
  rematch: 'Rematch',
  acceptRematch: 'Accept rematch',
  wantsRematch: 'Wants a rematch',
  waitingRematch: (names) => `Waiting for ${names.length > 2 ? names.length : list(names)}`,
  backToRoom: 'Back to the room',
  hostDecides: (name) => `When ${name} goes back to the room, you go too.`,

  connecting: 'Entering the room',
  reconnecting: 'No connection. Trying again.',
  ends: {
    missing: { title: 'This room does not exist', body: 'It may have expired. Check the code.' },
    full: { title: 'The room is full', body: 'It holds 16 players.' },
    started: { title: 'They are already playing', body: 'You can come in when this game ends.' },
    replaced: {
      title: 'Room open in another tab',
      body: 'Keep playing there, or come back in from here.',
    },
    kicked: {
      title: 'You were kicked out of the room',
      body: 'You can create another or join a different one.',
    },
    left: { title: 'You left the room', body: 'You can come back while it stays open.' },
    failed: { title: 'Something went wrong', body: 'The room cut the connection.' },
    membersOnly: { title: 'You need an account', body: 'Sign in and go straight to the room.' },
  },

  cell: (row, column, content) => `Row ${row}, column ${column}, ${content}`,
  emptyCell: 'empty',
  cellNotes: (digits) => `notes ${list(digits)}`,
  wrongDigit: (digit) => `${digit}, wrong`,
  complete: (digit) => `${digit}, complete`,
};
