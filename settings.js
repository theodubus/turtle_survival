const mySettings = {
    // scale : scale factor for the radius of the entities and the player
    desktopScale: 1,
    phoneScale: 0.75,

    // difficulty : difficulty of the game
    difficultyIncreaseRate: 0.0175,
    initialDifficulty: 0.25, // max is 1

    // dividerRadius : divider of the radius for spawning range and max distance
    destopDividerRadius: 1.2,
    phoneDividerRadius: 1.2,

    // font
    font: "20px Arial",
    bigFont: "40px Arial",

    // pinRadius : radius of the pin that indicates far away entities
    desktopPinRadius: 25,
    phonePinRadius: 21,
    pinFirstColor: "rgba(255, 255, 255, 0.6)",
    pinSecondColor: "rgba(0, 0, 0, 0.2)",

    // how the score is calculated
    score: {
        timeFactor: 5,
        killCountFactor: 2,
    },

    // data about the projectors in ghost mode
    projector: {
        meanYori: -400,
        stdYori: 20,
        ellipsisMeanRx: 100,
        ellipsisStdRx: 10,
        sizeReductionFactor: 0.75, // reduction of the ellipsis when phone
        playerSpeedRatio: 0.8,
    },

    // data about the player
    player: {
        desktopSpeed: 75,
        phoneSpeed: 55,
        maxHp: 10,
        maxGhostHp: 10,
        baseAnimationSpeed: 35, // in milliseconds
        bouleAnimationSpeed: 70, // in milliseconds
        ghostAnimationSpeed: 110, // in milliseconds
        radius: 30, // radius (size)
        ghostScaleMultiplier: 1.05, // scale multiplier when ghost mode is activated
    },

    // data about entities
    entities: {
        baseTolerance: 1.5, // tolerance for the entities to be considered touching the player
        ghostTolerance: 1.4, // tolerance for the entities to be considered touching the player when ghost mode is activated
        enemySpawnInterval: 8500, // in milliseconds
        maxEnemiesPerWave: 70, // max number of enemies per wave
        ghostMultiplier: 4, // Multiplier for the number of enemies per wave when ghost mode is activated
        renderMargin: 50, // in pixels, margin around the canvas where entities are rendered
        star: {
            max: 1, // max number of stars at once
            meanSpawnRate: 30, // in seconds
            meanSpawnRateReduction: 5, // in seconds
            meanGhostSpawnRate: 45, // in seconds
            ghostInitStarDistance: 150, // in pixels
            stdSpawnRate: 5, // in seconds
            minimumWaitTime: 10000, // in milliseconds
            animationSpeed: 90, // in milliseconds
            speed: 1, // not 0 for position calculation
            damage: 0,
            radius: 18, // radius (size)
            heightMultiplier: 1,
            maxDistance: 3.5, // times max between width and height of the canvas
            speedDuration: 15, // in seconds, time the player speed is increased when ghost mode is activated
            invincibleDuration: 10, // in seconds, time the player is invincible (no ghost mode)
            speedMultiplier: 2.8, // speed multiplier
            speedMultiplierGhost: 2.8, // speed multiplier
        },
        ghost: {
            max: 1, // max number of ghosts at once
            meanSpawnRate: 60, // in seconds
            meanSpawnRateReduction: 15, // in seconds
            firstSpawnAddition: 30, // in seconds
            stdSpawnRate: 7.5, // in seconds
            animationSpeed: 110, // in milliseconds
            playerSpeedRatio: 1.15,
            damage: 0,
            radius: 20, // radius (size)
            heightMultiplier: 1,
            maxDistance: 3.5, // times max between width and height of the canvas
            reduceScale: 1.2, // scale reduction of the entities when ghost mode is activated
            walkRadius: 150, // in pixels, radius of the circle where ghosts can walk
            speedMultiplier: 1.3, // speed multiplier of the player when ghost mode is activated
        },
        food: {
            max: 3, // max number of food at once
            meanSpawnRate: 30, // in seconds
            meanSpawnRateReduction: 10, // in seconds
            stdSpawnRate: 5, // in seconds
            animationSpeed: 90, // in milliseconds
            playerSpeedRatio: 0.8,
            damage: 3,
            radius: 15, // radius (size)
            heightMultiplier: 1.3,
            maxDistance: 3.5, // times max between width and height of the canvas
            walkRadius: 75, // in pixels, radius of the circle where food can walk
        },
        enemy: {
            // speed is defined as follow:
            // let speedEnemy = N(meanSpeedRatio * playerSpeed, stdSpeedRatio * playerSpeed)
            // speedEnemy = Math.max(minSpeedRatio * playerSpeed, Math.min(maxSpeedRatio * playerSpeed, speedEnemy))
            // currentEnemySpeed = speedEnemy * (currentGameDifficulty() + 2)/3
            minPlayerSpeedRatio: 0.3,
            maxPlayerSpeedRatio: 0.8,
            meanPlayerSpeedRatio: 0.5,
            stdPlayerSpeedRatio: 0.2,
            damage: 1,
            radius: 18, // radius (size)
            heightMultiplier: 1.3,
            maxDistance: 2.3, // times max between width and height of the canvas
            animationSpeed: 90, // in milliseconds
            killPoints: 1, // number of points added to the score when killed
        },
        greenEnemy: {
            animationSpeed: 75, // in milliseconds
            heightAddition: 0.3, // addition to the height of the entity in reference to normal enemies
            killPoints: 3, // number of points added to the score when killed
        },
        // La chenille de la planche 8 : comment ses morceaux s'assemblent
        // (ADR-0007, validé par l'humain, D-0056). Les longueurs sont en pixels
        // des frames, toutes dans le cadre `wiggler` (60 × 51, l'appui en
        // (30, 50) : sous les pieds, au milieu) ; les durées en millisecondes.
        wiggler: {
            appui: [30, 50],
            // les quatre anneaux, derrière l'appui de la tête, le long du
            // chemin qu'elle a suivi (abscisse curviligne), dans toutes les
            // directions, de profil compris : 18 px d’un anneau au suivant (ADR-0007, D-0057)
            ecarts: [17, 35, 53, 71],
            // la tête ne touche pas le sol : relevée, son bas tombe au niveau
            // du bas des boules des anneaux
            leveeTete: 17,
            // une image par cadence ; à chaque image, tous les morceaux
            // changent d'image et avancent ensemble de `pas` (la foulée des
            // pieds : le pied posé recule de 7 px en deux images) ; en colère,
            // plus vite que les 80 ms d'ADR-0007 (D-0091)
            cadence: { calme: 140, colere: 60 },
            pas: 3.5,
            // l'onde, de la tête vers la queue : le morceau k montre l'image
            // de marche que la tête montrait `retard[k]` images plus tôt ; et
            // chaque anneau se lève de `leveeAnneaux[i]` px sur son image i
            // (0 à 7), au rythme du rebond que ses frames dessinent déjà
            retard: [0, 2, 3, 4, 5],
            leveeAnneaux: [3, 1.5, 0, 1.5, 3, 1.5, 0, 1.5],
            // un morceau n'en couvre un plus proche de la tête que s'il est
            // plus bas, à l'écran, de `ordre` px par rang d'écart
            ordre: 4,
            // s'énerver : l'arrêt, puis le clignotement (1 : rouge) en
            // tremblant de ±1 px, puis le saut de rage (hauteurs, une étape
            // de retard par morceau), puis la marche en colère
            colere: {
                // en colère, la foulée double : chaque image avance de
                // `colere.pas`, à la cadence `cadence.colere` (D-0092) ; les
                // pieds glissent un peu, comme dans la variante que l'humain a vue
                pas: 7,
                arret: 280,
                clignotement: { duree: 60, rouge: [0, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1, 0], tremblement: 1 },
                saut: { duree: 50, hauteurs: [0, 4, 7, 8, 7, 4, 0] },
            },
            animations: {
                calme: { tete: 'wiggler_tete', anneaux: ['wiggler_anneau_1', 'wiggler_anneau_2', 'wiggler_anneau_3', 'wiggler_anneau_4'] },
                colere: {
                    tete: 'wiggler_tete_rouge',
                    anneaux: ['wiggler_anneau_rouge_1', 'wiggler_anneau_rouge_2', 'wiggler_anneau_rouge_3', 'wiggler_anneau_rouge_4'],
                },
            },
        },
        // Le magikoopa des planches 3 et 6 (ADR-0008, validé par l'humain,
        // D-0074) : ses frames sont dans le cadre `magikoopa` (74 × 65, l'appui
        // en (37, 52) : sous les pieds, au milieu). Le jeu dessine une direction
        // par ses frames quand elles existent, sinon retourne celles de sa
        // direction miroir (la montée sur le balai : d, hg, bg). Le rythme des
        // attaques part du code de Super Mario World (désassemblage SMWDisX,
        // bank_01.asm, à 60 images/s ; J-2026-12-03-L) : chaque valeur dit sa
        // source, ou qu'elle n'en a pas. JA-0004 les arbitrera avec les autres
        // coefficients. Les durées en millisecondes, les vitesses en pixels de
        // frame par seconde.
        magikoopa: {
            appui: [37, 52],
            attaques: {
                // `preparation`, du début du geste au tir, répartie sur les
                // frames d'avant le tir : SMW lève la baguette 48 images
                // (0,8 s), ralenti de 25 % à la demande de l'humain (D-0060) ;
                // `apres`, chaque frame après le tir : SMW alterne ses deux
                // poses toutes les 8 images (133 ms), arrondi à 140 ms puis
                // ralenti de 25 % (D-0060) ; `coup`, au feu, la frame du coup
                // (la traînée) tient autant, juste avant le tir, pour qu'elle
                // se voie (D-0062) ; `tir`, la frame du tir (numérotée depuis
                // 1) : à 1 s, et l'attaque dure 1,7 s, dans toutes les
                // directions ; bg, de la planche 6, a moins de frames
                feu: {
                    animation: 'magikoopa_attaque_feu',
                    preparation: 1000,
                    coup: 175,
                    apres: 175,
                    tir: { h: 16, hd: 16, d: 16, bd: 16, b: 16, bg: 9, g: 16, hg: 16 },
                    // la boule de feu, sans source : la vitesse de la magie, et
                    // 40 ms par frame, une hypothèse de l'agent que l'humain a
                    // fait remettre après l'avoir vue changée (D-0061)
                    projectile: { animation: 'boule_de_feu', vitesse: 150, image: 40 },
                },
                magie: {
                    animation: 'magikoopa_attaque_magie',
                    preparation: 1000,
                    coup: 0,
                    apres: 175,
                    tir: { h: 15, hd: 15, d: 15, bd: 15, b: 15, bg: 10, g: 15, hg: 15 },
                    // la magie : SMW 2 px par image, 120 px/s ; la planche dessine
                    // le magikoopa à 40 px, celui de SMW à 32 : 150 px/s ; les
                    // formes font un tour en 480 ms (SMW : 32 images, 533 ms ;
                    // 24 frames à 20 ms, le pas d'un GIF), remis par l'humain (D-0061)
                    projectile: { animation: 'formes_magiques', vitesse: 150, tour: 480 },
                },
            },
        },
    }
};

export function getSettings(){
    return mySettings;
}
