import type * as es from '../es';

export const PRIVACY: typeof es.PRIVACY = {
  updated: 'Updated on December 26, 2026',
  summary:
    'Enneada keeps only what it needs for you to play. It has no ads and no trackers, and it does not sell your data to anyone.',
  previous: 'Previous',
  next: 'Next',
  backToList: 'Back to the list',
  list: 'List',
  sections: [
    {
      title: 'If you play without an account',
      paragraphs: [
        'You do not need an account to play. Your name, your settings, your unfinished game, the daily sudoku, the techniques you have learned, your records and your results are kept in your own browser, and they go if you clear the data of this site.',
        'If you later sign in to an account from that browser, your results, your days of the daily sudoku and what you have learned are added to it.',
      ],
    },
    {
      title: 'If you sign in to an account',
      paragraphs: [
        'We keep your email, the name you choose and the date you created it. The email is there to recognize you and to send you the code to sign in, which expires after 10 minutes. Neither your friends nor the people you play with can see it.',
        'We also keep the results of your games: mode, level, whether you won, time, points and date. And which days you solved the daily sudoku, whether on time or later, and which techniques you have learned, so that they follow you to any device.',
        'Every account has a friend number. We also keep your friends, the requests, the invitations, the last time you were here and the room you are in, so that your friends can find you. They see your name, whether you are online and, in the table of the week, your points and how many games you have played.',
        'A cookie keeps you signed in for 60 days at most. After that you have to sign in again.',
      ],
    },
    {
      title: 'If you sign in with Google',
      paragraphs: [
        'Google gives us your name, your email, your picture and an identifier. We keep the email, the identifier and your first name, which we suggest as the name others see and you can change. We do not keep the picture.',
        'We only use that data to create your account and let you into it. We cannot see your messages, your contacts or anything else from Google.',
      ],
    },
    {
      title: 'If you challenge someone',
      paragraphs: [
        'A challenge keeps the board, the name of whoever made it and how fast they solved each cell. For whoever takes it, it keeps the name, the time, the cells, the mistakes and the hints. Anyone with the link can see it.',
        'A challenge that nobody plays for 60 days is deleted. It is not tied to your account: if you want it deleted sooner, write to us.',
      ],
    },
    {
      title: 'Recorded games',
      paragraphs: [
        'So that there is always someone to play against, we keep some of the games that were won: those you play alone with an account and the races against strangers. We keep the board and the pace, without a name or anything that leads to your account, and new ones replace the old ones over time.',
      ],
    },
    {
      title: 'In the rooms',
      paragraphs: [
        'Whoever is in your room sees your name, how your game is going, your reactions and what you write in the chat. There is no chat against strangers.',
        'The room keeps all of that so that you can go on if someone loses the connection. Once it has been empty for more than half an hour, all of it is deleted as soon as someone opens another one.',
      ],
    },
    {
      title: 'If someone sends a report',
      paragraphs: [
        'We get an email with the reason, whatever the person reporting tells us, the name and account identifier of both, if they have one, the code of the room and the last things the reported person wrote in the chat. They are not told.',
        'We read that email to decide what to do. The database only remembers, for a day, that there was a report in that room, so that nobody sends the same one many times.',
      ],
    },
    {
      title: 'Who helps us',
      paragraphs: [
        'Vercel hosts the website, Neon keeps the database and Resend sends the emails: the codes to sign in and the reports. The server and the database are in the United States.',
        'As on any website, your IP address reaches the server. We note it down for a while, apart from your account, to slow down whoever tries to sign in many times in a row.',
      ],
    },
    {
      title: 'Deleting your data',
      paragraphs: [
        'In “Account”, the “Delete account” button removes your account, your results, your days of the daily sudoku, what you have learned, your friends and your invitations right away. Backups disappear within hours.',
        'What you did in a room is deleted with the room, and what is in your browser stays there until you delete it.',
      ],
    },
  ],
  contact: {
    title: 'Write to us',
    invitation: 'To ask for a copy of your data, correct it or ask whatever you like:',
  },
};
