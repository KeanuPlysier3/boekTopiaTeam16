// constants/flight.js: all sizes in metres, all times in ms
// a saved book flies from the pile into a gap in its bookcase
export const Flight = {
  delay: 400, // ms after the beam appears before the book starts to move
  lift: 2,    // how high the book rises above the pile
  bob: 0.05,  // how far it bobs up and down while it floats
  front: 1.5, // how far in front of the bookcase it lines up before it slides in

  // how long each phase takes
  durations: {
    lift: 600,   // up from the pile
    hold: 400,   // floating still
    turn: 500,   // turning upright, spine to the room
    travel: 900, // to just in front of its gap
    slide: 400,  // into the gap
  },
};
