import { ctx, canvas } from './canvas.js';

const pi = Math.PI;

var positions = {
  // Here, fixed is the outer circle and inner is the small circle that moves
    fixedX: undefined,
    fixedY: undefined,
    innerX: undefined,
    innerY: undefined
};

var angle = undefined;

// Qui tient le joystick : `null` s'il est relâché, `'souris'` pendant un
// glisser commencé dans le canvas, ou l'identifiant du doigt qui l'a posé.
// Ses coordonnées ne le disent pas : le coin (0, 0) du canvas en est une
// (B-0011).
var holder = null;

// La position d'un évènement de souris ou d'un doigt dans le canvas, en
// pixels du dessin, où qu'il soit sur la page : le canvas y est centré, et
// bordé.
function canvasPosition(point) {
    const rect = canvas.getBoundingClientRect();
    return [point.clientX - rect.left - canvas.clientLeft, point.clientY - rect.top - canvas.clientTop];
}

export function getDirection() {
    if (angle === undefined) return undefined;
    var radianAngle = -angle;

    if (radianAngle > -Math.PI / 8 && radianAngle <= Math.PI / 8) {
        return 'd';
    } else if (radianAngle > Math.PI / 8 && radianAngle <= 3 * Math.PI / 8) {
        return 'hd';
    } else if (radianAngle > 3 * Math.PI / 8 && radianAngle <= 5 * Math.PI / 8) {
        return 'h';
    } else if (radianAngle > 5 * Math.PI / 8 && radianAngle <= 7 * Math.PI / 8) {
        return 'hg';
    } else if (radianAngle > 7 * Math.PI / 8 || radianAngle <= -7 * Math.PI / 8) {
        return 'g';
    } else if (radianAngle > -7 * Math.PI / 8 && radianAngle <= -5 * Math.PI / 8) {
        return 'bg';
    } else if (radianAngle > -5 * Math.PI / 8 && radianAngle <= -3 * Math.PI / 8) {
        return 'b';
    } else if (radianAngle > -3 * Math.PI / 8 && radianAngle <= -Math.PI / 8) {
        return 'bd';
    }
}

// L'angle où pointe le joystick, ou `undefined` s'il ne pointe nulle part :
// relâché, ou pile au centre, où `Math.atan2(0, 0)` vaudrait 0, comme pile à
// droite (B-0001).
export function getAngle() {
    if (angle === undefined) return undefined;
    if (positions.innerX === positions.fixedX && positions.innerY === positions.fixedY) return undefined;
    return -angle;
}

function touchStart(who, x, y) {
    if (holder !== null) return;
    holder = who;
    positions.fixedX = positions.innerX = x;
    positions.fixedY = positions.innerY = y;
}

function touchMove(x, y) {
    if (holder === null) return;

    positions.innerX = x;
    positions.innerY = y;

    angle = Math.atan2(
        positions.innerY - positions.fixedY,
        positions.innerX - positions.fixedX
    );

    // If inner circle is outside joystick radius, reduce it to the circumference
    if (!(
        (x - positions.fixedX) ** 2 +
        (y - positions.fixedY) ** 2 < 50 ** 2
        ))
    {
        positions.innerX = Math.round(Math.cos(angle) * 50 + positions.fixedX);
        positions.innerY = Math.round(Math.sin(angle) * 50 + positions.fixedY);
    }
}

function touchEndOrCancel() {
    holder = null;
    positions.fixedX
    = positions.fixedY
    = positions.innerX
    = positions.innerY
    = angle
    = undefined;
}

// Le doigt d'identifiant `id` parmi `touches`, ou `undefined`.
function findTouch(touches, id) {
    for (let i = 0; i < touches.length; i++) {
        if (touches[i].identifier === id) return touches[i];
    }
}

// Le premier doigt posé tient le joystick ; un autre ne le dirige ni ne le
// relâche (B-0011). Un doigt se prend dans le canvas, comme la souris : le
// joystick se dessine sous lui (B-0006).
canvas.addEventListener("touchstart", function(e) {
    const finger = e.changedTouches[0];
    touchStart(finger.identifier, ...canvasPosition(finger));
});

canvas.addEventListener("touchmove", function(e) {
    const finger = findTouch(e.changedTouches, holder);
    if (finger) touchMove(...canvasPosition(finger));
});

function touchEnd(e) {
    if (findTouch(e.changedTouches, holder)) touchEndOrCancel();
}

canvas.addEventListener("touchend", touchEnd);
canvas.addEventListener("touchcancel", touchEnd);

// À la souris, le joystick se pose dans le canvas, puis se suit sur toute la
// page, et se relâche où que ce soit (B-0003, D-0023).
canvas.addEventListener("mousedown", function (e) {
    touchStart('souris', ...canvasPosition(e));
});

window.addEventListener("mousemove", function (e) {
    if (holder !== 'souris') return;
    // Sans bouton enfoncé, le glisser est fini, même si son relâchement
    // s'est perdu hors de la fenêtre.
    if (e.buttons === 0) {
        touchEndOrCancel();
        return;
    }
    touchMove(...canvasPosition(e));
});

window.addEventListener("mouseup", function () {
    if (holder === 'souris') touchEndOrCancel();
});

export function renderJoystick() {
    // Invert Y axis and turn into positive
    // var displayAngle = -angle; //(-angle + 2*pi) % (2*pi);
    
    // ctx.fillStyle = "#0008";
    // if (!(positions.fixedX || positions.fixedY)) {
    //     return;
    // };
    
    // // Display data
    // ctx.fillText(
    //     `Angle: ${Math.round((displayAngle * 180) / pi)} degrees (${
    //     Math.round(displayAngle * 100) / 100
    //     } radians)`,
    //     200,
    //     200
    // );

    // ctx.fillText(`Game difficulty: ${gameDifficulty()}`, 200, 200);

    // ctx.fillText(`Raw angle: ${Math.round(angle * 100) / 100} radians (inverted Y axis)`, 20, 50);
    // ctx.fillText(`Inner joystick: (${positions.innerX},${positions.innerY})`, 200, 200);
    // ctx.fillText(`Touch start point: (${positions.fixedX},${positions.fixedY}) or (${Math.round(positions.fixedX/window.innerWidth*1000)/1000},${Math.round(positions.fixedY/window.innerHeight*1000)/1000})`, 200, 300);
    
    // Draw joystick outer circle
    ctx.beginPath();
    ctx.fillStyle = "#0004";
    ctx.arc(positions.fixedX, positions.fixedY, 50, 0, 2 * pi);
    ctx.fill();
    ctx.closePath();

    // Draw inner circle
    ctx.beginPath();
    ctx.fillStyle = "#0008";
    ctx.arc(positions.innerX, positions.innerY, 30, 0, 2 * pi);
    ctx.fill();
    ctx.closePath();
}







/*var keys = {37: 1, 38: 1, 39: 1, 40: 1};

function preventDefault(e) {
  e.preventDefault();
}

function preventDefaultForScrollKeys(e) {
  if (keys[e.keyCode]) {
    preventDefault(e);
    return false;
  }
}

// modern Chrome requires { passive: false } when adding event
var supportsPassive = false;
try {
  window.addEventListener("test", null, Object.defineProperty({}, 'passive', {
    get: function () { supportsPassive = true; } 
  }));
} catch(e) {}

var wheelOpt = supportsPassive ? { passive: false } : false;
var wheelEvent = 'onwheel' in document.createElement('div') ? 'wheel' : 'mousewheel';

window.addEventListener('DOMMouseScroll', preventDefault, false); // older FF
window.addEventListener(wheelEvent, preventDefault, wheelOpt); // modern desktop
window.addEventListener('touchmove', preventDefault, wheelOpt); // mobile
window.addEventListener('keydown', preventDefaultForScrollKeys, false);*/