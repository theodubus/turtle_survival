import { defineConfig } from 'vitest/config';
import jeu, { commun, images } from './vitest.jeu.config.js';

// `npx vitest run` lance les deux projets, donc tous les tests ;
// `--project jeu` ne lance que ceux du jeu, en quelques secondes, et
// `--project images` que ceux qui lisent des images.
export default defineConfig({
    test: {
        projects: [jeu, { test: { ...commun, name: 'images', include: images } }],
    },
});
