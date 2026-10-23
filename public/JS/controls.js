// MOUSE LOOK: turns mouse movement into the player's view direction, like in a normal first person game.
// this file only knows about the player and the headPivot it is given, not about the renderer or the network

// how far the view turns for every pixel the mouse moves, in radians. 0.002 is about 3.6 degrees per 30 pixels
const sensitivity = 0.001;

// the most the head can tilt up or down, in radians. a hair under 90 degrees (straight up or down): at exactly 90
// the view could flip over backwards
const maxPitch = Math.PI / 2 - 0.02;

export const createControls = (canvas, player, headPivot) => {
    // yaw is the left and right direction and lives on the player, pitch is up and down and lives on the headPivot.
    // start from the rotation the player already has, so the view does not jump on the first mouse movement
    let yaw = player.rotation.y;
    let pitch = headPivot.rotation.x;

    // the browser only allows locking the mouse as a reaction to a click or key press, never on its own
    canvas.addEventListener('click', () => {
        canvas.requestPointerLock();
    });

    document.addEventListener('mousemove', (event) => {
        // only look around while the mouse is locked to the canvas. outside of it the cursor is a normal cursor
        if (document.pointerLockElement !== canvas) return;

        // movementX and movementY are how many pixels the mouse moved since the last event, they keep coming even
        // when the cursor would have hit the edge of the screen. that is what pointer lock is for

        // the player faces +z, so turning right is turning clockwise seen from above, which is a NEGATIVE rotation
        // around y in three.js. moving the mouse right (positive movementX) therefore subtracts
        yaw -= event.movementX * sensitivity;

        // a positive rotation around x tips the view down. moving the mouse up gives a negative movementY,
        // which makes the rotation negative and tips the view up, so here we add
        pitch += event.movementY * sensitivity;

        // stop at straight up and straight down
        pitch = Math.max(-maxPitch, Math.min(maxPitch, pitch));

        player.rotation.y = yaw;
        headPivot.rotation.x = pitch;
    });

    return {
        // the current view direction, so it can be sent to the opponent: two numbers are enough for their clone
        getLook: () => ({ yaw, pitch }),
    };
};
