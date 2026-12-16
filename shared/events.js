// Every socket event name, imported by server, booth and screen.


// Booth to server: "I am booth X". Sent on every (re)connect.
export const BOOTH_JOIN = 'booth:join';
export const SCREEN_JOIN = 'screen:join';
// Server to screen: how many booths are connected right now.
export const BOOTHS_CONNECTED = 'booths:connected';

// Screen to server: go to this step. Server to booths and screen: this is the step now.
export const UPDATE_GAME_STATE = 'game:state';



// Booth to server: this player pressed Klaar. Server to booth: you are player 1.
export const PLAYER_READY = 'player:ready';
export const PLAYER1 = 'player:1';
// Server to screen: which booths have pressed Klaar.
export const PLAYERS_READY = 'players:ready';

export const CAST_SPELL = 'player:castSpell';

// Screen to server: a book landed in a bookcase. Server to screen: the new number of saved books.
export const BOOK_SAVED = 'book:saved';

// The steps the booths and the screen move through.
export const GAME_STATE = { WAITING: 0, LOBBY: 1, VIDEO: 2, EXPLANATION: 3, GAME: 4, END: 5 }; // in the order they happen

// Server to booth: the id of the riddle to show.
export const SEND_RIDDLE = 'riddle:send';

export const RIDDLE_ANSWER = 'riddle:answer'; // Booth to server: the answer to the riddle

export const TIMER_COUNT = 'timer:count'; // Server to screen: the current timer count

export const ANSWER_FEEDBACK = 'answer:feedback'; // Server to booth: whether the answer was correct or not

export const LEADERBOARD = 'leaderboard'; // Server to screen: the sorted leaderboard of the day

export const SEND_QR_DATA = 'qr:data'; // Server to screen: the QR code data for the end screen
export const AGE_SELECTED = 'age:selected'; // Booth to server: the age group this player picked (needed for the physical button)
export const RESET_GAME = 'game:reset';

export const VIDEO_ENDED = 'video:ended'; // Screen to server: the intro video on the big screen has finished

export const PLAYERS_NUMBER = 'players:number'; // Server to booths: booth numbers in join order, index + 1 = player number

export const QUEUE_STATUS = 'queue:status';

export const PASSWORD_SET = 'password:set'; // Server to booths: the password for the current group

export const PASSWORD_CORRECT = 'password:correct'; // Server to booths: the password was correct

export const TEAM_CHECK = 'team:check'; // Server to booths: the team check event

export const FAIL_SPELL = 'fail:spell'; // Server to booths: the spell failed