import { player, getGhostStatus } from './player.js';
import { updateWorldPosition } from './world.js';
import { getDirection, getAngle } from './joystick.js';
import { getDeltaTime } from "./game.js";
import { getSettings } from './settings.js';
import { now } from './utils.js';

// Les touches enfoncées : à la place de chacune sur le clavier (`e.code`), ce
// qu'elle commande, noté à son appui. Une lettre commande par sa place, pas
// par son caractère (`e.key`), que Maj et Verr. Maj changent entre l'appui
// et le relâchement (B-0002) : à la place de ZQSD sur un clavier AZERTY, de
// WASD sur un QWERTY (D-0024). Une flèche commande par ce qu'elle produit :
// le pavé numérique, Verr. Num éteint, en donne à ses propres places. Chaque
// touche se relâche par sa place.
let keysPressed = {};

const DROITE = ['ArrowRight', 'KeyD'];
const GAUCHE = ['ArrowLeft', 'KeyA'];
const HAUT = ['ArrowUp', 'KeyW'];
const BAS = ['ArrowDown', 'KeyS'];

// Vrai si une touche enfoncée commande l'une de celles-ci.
function pressed(codes) {
    const commands = Object.values(keysPressed);
    return codes.some((code) => commands.includes(code));
}

// Vrai si une touche de déplacement est enfoncée.
function movementKeyPressed() {
    return pressed(DROITE) || pressed(GAUCHE) || pressed(HAUT) || pressed(BAS);
}

// Met à jour la position du monde en fonction des touches appuyées
export function updateMovement() {
    let dx = 0;
    let dy = 0;
    let multiplicator = 1;
    if (getGhostStatus()){
        multiplicator = getSettings().entities.ghost.speedMultiplier;
        if (player.speedUntil > now()){
            multiplicator = getSettings().entities.star.speedMultiplierGhost;
        }
    }
    else if (player.InvincibleUntil > now()){
        multiplicator = getSettings().entities.star.speedMultiplier;
    }
    

    const angle = getAngle();

    // Un angle nul, le joystick pointé pile à droite, est un angle (B-0001).
    if (angle !== undefined) {
        dx = -Math.cos(angle) * player.speed * multiplicator;
        dy = Math.sin(angle) * player.speed * multiplicator;
    }
    else {
        if (pressed(DROITE)) {
            dx -= player.speed * multiplicator;
        }
        if (pressed(GAUCHE)) {
            dx += player.speed * multiplicator;
        }
        if (pressed(HAUT)) {
            dy += player.speed * multiplicator;
        }
        if (pressed(BAS)) {
            dy -= player.speed * multiplicator;
        }
        
        if (dx != 0 && dy != 0) {
            // on normalise pour que le deplacement total soit la vitesse du joueur
            const norm = Math.sqrt(dx * dx + dy * dy);
            dx = dx / norm * player.speed * multiplicator;
            dy = dy / norm * player.speed * multiplicator;
        }
    }

    updateWorldPosition(dx * getDeltaTime(), dy * getDeltaTime());

}

// Met a jour la direction du joueur en fonction des touches appuyées
export function updateDirection() {

    const direction = getDirection();

    if (direction) {
        player.direction = direction;
        return;
    }

    let dx = 0;
    let dy = 0;
    if (pressed(DROITE)) {
        dx -= 1;
    }
    if (pressed(GAUCHE)) {
        dx += 1;
    }
    if (pressed(HAUT)) {
        dy += 1;
    }
    if (pressed(BAS)) {
        dy -= 1;
    }

    if (dx == 0 && dy == 0) {
        return;
    }

    const angle = Math.atan2(dy, dx);
    if (angle > -Math.PI / 8 && angle <= Math.PI / 8) {
        player.direction = 'g';
    } else if (angle > Math.PI / 8 && angle <= 3 * Math.PI / 8) {
        player.direction = 'hg';
    } else if (angle > 3 * Math.PI / 8 && angle <= 5 * Math.PI / 8) {
        player.direction = 'h';
    } else if (angle > 5 * Math.PI / 8 && angle <= 7 * Math.PI / 8) {
        player.direction = 'hd';
    } else if (angle > 7 * Math.PI / 8 || angle <= -7 * Math.PI / 8) {
        player.direction = 'd';
    } else if (angle > -7 * Math.PI / 8 && angle <= -5 * Math.PI / 8) {
        player.direction = 'bd';
    } else if (angle > -5 * Math.PI / 8 && angle <= -3 * Math.PI / 8) {
        player.direction = 'b';
    } else if (angle > -3 * Math.PI / 8 && angle <= -Math.PI / 8) {
        player.direction = 'bg';
    }
}

export function updateStatic() {
    if (!player.eating && !getGhostStatus()){
        if (player.currentImage !== 0) {
            if (!getDirection() && !movementKeyPressed()) {
                player.currentImage = 0;
            }
        }
        else {
            if (getDirection() || movementKeyPressed()) {
                player.currentImage = 1;
            }
        }
    }
}


// Gestion des touches du clavier (pression)
export function keyDownHandler(e) {
    keysPressed[e.code] = e.key?.startsWith('Arrow') ? e.key : e.code;
}

// Gestion des touches du clavier (relâchement)
export function keyUpHandler(e) {
    delete keysPressed[e.code];
}

// Relâche toutes les touches : la fenêtre qui perd la main ne reçoit pas le
// relâchement de celles qu'on tenait (B-0002).
export function releaseAllKeys() {
    keysPressed = {};
}
