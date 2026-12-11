# Les transitions neutres des aperçus de la planche 11

Fait par `transitions.py` (D-0109, T-0066) : pour chaque case de chaque aperçu, si l'action
part de la pose neutre (debout, `b001_09`, ou qui respire, `b061`) et y revient. Une action
compare sa première et sa dernière image ; une boucle, sa frame la plus proche, par laquelle
on y entre et on en sort. Entre parenthèses, la ressemblance avec la pose neutre la plus
proche (la part des pixels pareils, de 0 à 1). Chaque aperçu sous son nom ; son titre
est dans `README.md`.

- **oui** (au moins 0.8) : l'action part de la pose neutre, ou y revient ;
- **proche** (0.4 à 0.8) : une pose debout qui en diffère par la gueule, un bras, une
  flexion : un saut d'une frame ;
- **non** (moins de 0.4) : une autre posture ; il faut des frames entre les deux, prises
  ailleurs sur la planche ou créées.

Une mesure, pas un regard : les seuils ont été vus à l'œil sur les cas limites, un visage
de face pèse plus qu'un dos. Une action qui servira en jeu se regarde frame par frame.

Le tableau juge ce que la planche donne : sans les frames que l'aperçu ajoute pour relier une
action à la pose debout (06, le souffle de feu), ni celles qu'il crée au milieu d'une action
(04), et en disant quand l'entrée d'une action n'est que sa sortie jouée à l'envers (08).

## 00-calage

| case | avant | après |
| --- | --- | --- |
| par les pieds : l'aperçu, l'extraction (ADR-0004) | oui (1.00, frame 1 ~ debout h) | oui (1.00, frame 1 ~ debout h) |
| par la tête : le jeu aujourd'hui (assets/player) | oui (1.00, frame 1 ~ debout h) | oui (1.00, frame 1 ~ debout h) |
| par le milieu de sa hauteur | oui (1.00, frame 1 ~ debout h) | oui (1.00, frame 1 ~ debout h) |

## 01-marche

| case | avant | après |
| --- | --- | --- |
| h · b001_01 | oui (0.90, frame 1 ~ debout h) | oui (0.90, frame 1 ~ debout h) |
| hd · b001_02 | oui (0.85, frame 1 ~ debout hd) | oui (0.85, frame 1 ~ debout hd) |
| d · b001_03 | oui (1.00, frame 1 ~ debout d) | oui (1.00, frame 1 ~ debout d) |
| bd · b001_04 | proche (0.74, frame 1 ~ debout bd) | proche (0.74, frame 1 ~ debout bd) |
| b · b001_05 | oui (0.90, frame 1 ~ debout b) | oui (0.90, frame 1 ~ debout b) |
| bg · b001_06 | proche (0.74, frame 1 ~ debout bg) | proche (0.74, frame 1 ~ debout bg) |
| g · b001_07 | oui (1.00, frame 1 ~ debout g) | oui (1.00, frame 1 ~ debout g) |
| hg · b001_08 | oui (0.85, frame 1 ~ debout hg) | oui (0.85, frame 1 ~ debout hg) |

## 02-debout

| case | avant | après |
| --- | --- | --- |
| h · b001_09, image 1 | oui (1.00, frame 1 ~ debout h) | oui (1.00, frame 1 ~ debout h) |
| hd · b001_09, image 2 | oui (1.00, frame 1 ~ debout hd) | oui (1.00, frame 1 ~ debout hd) |
| d · b001_09, image 3 | oui (1.00, frame 1 ~ debout d) | oui (1.00, frame 1 ~ debout d) |
| bd · b001_09, image 4 | oui (1.00, frame 1 ~ debout bd) | oui (1.00, frame 1 ~ debout bd) |
| b · b001_09, image 5 | oui (1.00, frame 1 ~ debout b) | oui (1.00, frame 1 ~ debout b) |
| bg · b001_09, image 6 | oui (1.00, frame 1 ~ debout bg) | oui (1.00, frame 1 ~ debout bg) |
| g · b001_09, image 7 | oui (1.00, frame 1 ~ debout g) | oui (1.00, frame 1 ~ debout g) |
| hg · b001_09, image 8 | oui (1.00, frame 1 ~ debout hg) | oui (1.00, frame 1 ~ debout hg) |

## 03-respire

| case | avant | après |
| --- | --- | --- |
| h · b061_01 | oui (1.00, frame 1 ~ respire h) | oui (1.00, frame 1 ~ respire h) |
| hd · b061_02 | oui (1.00, frame 1 ~ respire hd) | oui (1.00, frame 1 ~ respire hd) |
| d · b061_03 | oui (1.00, frame 1 ~ respire d) | oui (1.00, frame 1 ~ respire d) |
| bd · b061_04 | oui (1.00, frame 1 ~ respire bd) | oui (1.00, frame 1 ~ respire bd) |
| b · b061_05 | oui (1.00, frame 1 ~ respire b) | oui (1.00, frame 1 ~ respire b) |
| bg · b061_06 | oui (1.00, frame 1 ~ respire bg) | oui (1.00, frame 1 ~ respire bg) |
| g · b061_07 | oui (1.00, frame 1 ~ respire g) | oui (1.00, frame 1 ~ respire g) |
| hg · b061_08 | oui (1.00, frame 1 ~ respire hg) | oui (1.00, frame 1 ~ respire hg) |

## 04-nage

| case | avant | après |
| --- | --- | --- |
| h · b004_01 | proche (0.55, frame 2 ~ respire h) | proche (0.55, frame 2 ~ respire h) |
| hd · b004_02 | non (0.40, frame 5 ~ respire hd) | non (0.40, frame 5 ~ respire hd) |
| d · b004_03 | non (0.29, frame 2 ~ respire d) | non (0.29, frame 2 ~ respire d) |
| bd · b004_04 1 à 3, une frame créée, 4 à 8, la frame créée | proche (0.40, frame 6 ~ respire bd) | proche (0.40, frame 6 ~ respire bd) |
| b · b004_05 2 à 10, puis frames créées : 3 à 9 en miroir | proche (0.45, frame 1 ~ respire b) | proche (0.45, frame 1 ~ respire b) |
| bg · b004_06 1 à 3, une frame créée, 4 à 8, la frame créée | proche (0.40, frame 6 ~ respire bg) | proche (0.40, frame 6 ~ respire bg) |
| g · b004_07 | non (0.29, frame 2 ~ respire g) | non (0.29, frame 2 ~ respire g) |
| hg · b004_08 | non (0.40, frame 5 ~ respire hg) | non (0.40, frame 5 ~ respire hg) |

## 04bis-nage-meme-brasse

| case | avant | après |
| --- | --- | --- |
| h · b004_01 | proche (0.55, frame 2 ~ respire h) | proche (0.55, frame 2 ~ respire h) |
| hd · b004_02 | non (0.40, frame 5 ~ respire hd) | non (0.40, frame 5 ~ respire hd) |
| d · b004_03 | non (0.29, frame 2 ~ respire d) | non (0.29, frame 2 ~ respire d) |
| bd · b004_04 1 à 3, une frame créée, 4 à 8, la frame créée | proche (0.40, frame 6 ~ respire bd) | proche (0.40, frame 6 ~ respire bd) |
| b · b004_05 2 à 10, puis frames créées : 3 à 9 en miroir | proche (0.45, frame 1 ~ respire b) | proche (0.45, frame 1 ~ respire b) |
| bg · b004_06 1 à 3, une frame créée, 4 à 8, la frame créée | proche (0.40, frame 6 ~ respire bg) | proche (0.40, frame 6 ~ respire bg) |
| g · b004_07 | non (0.29, frame 2 ~ respire g) | non (0.29, frame 2 ~ respire g) |
| hg · b004_08 | non (0.40, frame 5 ~ respire hg) | non (0.40, frame 5 ~ respire hg) |

## 05-coup-de-poing

| case | avant | après |
| --- | --- | --- |
| glissé · h · b016_01 b016_09 | proche (0.51, première ~ respire h) | proche (0.49, dernière ~ debout h) |
| glissé · hd · b016_02 b016_10 | proche (0.48, première ~ respire hd) | proche (0.59, dernière ~ respire hd) |
| glissé · d · b016_03 b016_11 | non (0.25, première ~ debout d) | non (0.35, dernière ~ respire d) |
| glissé · bd · b016_04 b016_12 | proche (0.45, première ~ debout bd) | proche (0.46, dernière ~ debout bd) |
| glissé · b · b016_05 b016_13 | proche (0.45, première ~ debout b) | proche (0.49, dernière ~ debout b) |
| glissé · bg · b016_06 b016_14 | proche (0.53, première ~ debout bg) | proche (0.61, dernière ~ debout bg) |
| glissé · g · b016_07 b016_15 | proche (0.62, première ~ debout g) | proche (0.58, dernière ~ debout g) |
| glissé · hg · b016_08 b016_16 | non (0.40, première ~ respire hg) | proche (0.43, dernière ~ debout hg) |
| sur place · h · b016_25 b016_33 (2 : 5 fois) b016_41 | proche (0.51, première ~ respire h) | proche (0.49, dernière ~ debout h) |
| sur place · hd · b016_26 b016_34 (2 : 5 fois) b016_42 | proche (0.48, première ~ respire hd) | proche (0.59, dernière ~ respire hd) |
| sur place · d · b016_27 b016_35 (2 : 5 fois) b016_43 | non (0.25, première ~ debout d) | proche (0.44, dernière ~ debout d) |
| sur place · bd · b016_28 b016_36 (2 : 5 fois) b016_44 | proche (0.45, première ~ debout bd) | proche (0.46, dernière ~ debout bd) |
| sur place · b · b016_29 b016_37 (2 : 5 fois) b016_45 | proche (0.45, première ~ debout b) | proche (0.44, dernière ~ debout b) |
| sur place · bg · b016_30 b016_38 (2 : 5 fois) b016_46 | proche (0.53, première ~ debout bg) | proche (0.61, dernière ~ debout bg) |
| sur place · g · b016_31 b016_39 (2 : 5 fois) b016_47 | proche (0.62, première ~ debout g) | proche (0.59, dernière ~ debout g) |
| sur place · hg · b016_32 b016_40 (2 : 5 fois) b016_48 | non (0.40, première ~ respire hg) | proche (0.43, dernière ~ debout hg) |

## 06-souffle-de-feu

| case | avant | après |
| --- | --- | --- |
| h · b017_01 b017_09 b017_17 · avant : b047_01#1 · après : b047_01#1 | proche (0.62, première ~ respire h) ; l'aperçu la relie à la pose debout par d'autres actions | proche (0.61, dernière ~ respire h) ; l'aperçu la relie à la pose debout par d'autres actions |
| hd · b017_02 b017_10 b017_18 · avant : b061_02#2 b017_18#4 · après : b061_02#2,1 | proche (0.43, première ~ respire hd) ; l'aperçu la relie à la pose debout par d'autres actions | oui (0.82, dernière ~ respire hd) ; l'aperçu la relie à la pose debout par d'autres actions |
| d · b017_03 b017_11 b017_19 · avant : b043_02#1 b043_01#2 · après : 2 frames créées, b017_19#2 étirée (se redresse), puis b043_01#2 b043_02#1 | non (0.31, première ~ respire d) ; l'aperçu la relie à la pose debout par d'autres actions et des frames créées | non (0.26, dernière ~ respire d) ; l'aperçu la relie à la pose debout par d'autres actions et des frames créées |
| bd · b017_04 b017_12 b017_20 · avant : b061_04#2,3,4 b017_20#4 · après : b061_04#4,3,2 | non (0.29, première ~ respire bd) ; l'aperçu la relie à la pose debout par d'autres actions | proche (0.45, dernière ~ respire bd) ; l'aperçu la relie à la pose debout par d'autres actions |
| b · b017_05 b017_13 b017_21 · avant : b071_05#15 b048_01#1 · après : 2 frames créées, b017_21#4 étirée (se redresse), puis b048_01#1 b071_05#15 | non (0.34, première ~ debout b) ; l'aperçu la relie à la pose debout par d'autres actions et des frames créées | non (0.35, dernière ~ respire b) ; l'aperçu la relie à la pose debout par d'autres actions et des frames créées |
| bg (miroir de bd) · b017_04 b017_12 b017_20 · avant : b061_04#2,3,4 b017_20#4 · après : b061_04#4,3,2 | non (0.29, première ~ respire bg) ; l'aperçu la relie à la pose debout par d'autres actions | proche (0.45, dernière ~ respire bg) ; l'aperçu la relie à la pose debout par d'autres actions |
| g (miroir de d) · b017_03 b017_11 b017_19 · avant : b043_02#1 b043_01#2 · après : 2 frames créées, b017_19#2 étirée (se redresse), puis b043_01#2 b043_02#1 | non (0.31, première ~ respire g) ; l'aperçu la relie à la pose debout par d'autres actions et des frames créées | non (0.26, dernière ~ respire g) ; l'aperçu la relie à la pose debout par d'autres actions et des frames créées |
| hg (miroir de hd) · b017_02 b017_10 b017_18 · avant : b061_02#2 b017_18#4 · après : b061_02#2,1 | proche (0.43, première ~ respire hg) ; l'aperçu la relie à la pose debout par d'autres actions | oui (0.82, dernière ~ respire hg) ; l'aperçu la relie à la pose debout par d'autres actions |

## 07-saute

| case | avant | après |
| --- | --- | --- |
| h · b042_01 b002_01 | proche (0.72, première ~ respire h) | oui (0.85, dernière ~ debout h) |
| hd · b042_02 b002_02 | oui (0.83, première ~ respire hd) | proche (0.77, dernière ~ respire hd) |
| d · b042_03 b002_03 | proche (0.53, première ~ respire d) | proche (0.70, dernière ~ debout d) |
| bd · b042_04 b002_04 | proche (0.59, première ~ respire bd) | proche (0.55, dernière ~ debout bd) |
| b · b042_05 b002_05 | proche (0.42, première ~ debout b) | proche (0.44, dernière ~ respire b) |
| bg · b042_06 b002_06 | proche (0.59, première ~ respire bg) | proche (0.55, dernière ~ debout bg) |
| g · b042_07 b002_07 | proche (0.53, première ~ respire g) | proche (0.70, dernière ~ debout g) |
| hg · b042_08 b002_08 | oui (0.83, première ~ respire hg) | proche (0.77, dernière ~ respire hg) |

## 07bis-saute-plus-longtemps

| case | avant | après |
| --- | --- | --- |
| h · b042_01 (6 : 2 fois, 7 : 4 fois) b002_01 | proche (0.72, première ~ respire h) | oui (0.85, dernière ~ debout h) |
| hd · b042_02 (6 : 2 fois, 7 : 4 fois) b002_02 | oui (0.83, première ~ respire hd) | proche (0.77, dernière ~ respire hd) |
| d · b042_03 (6 : 2 fois, 7 : 4 fois) b002_03 | proche (0.53, première ~ respire d) | proche (0.70, dernière ~ debout d) |
| bd · b042_04 (6 : 2 fois, 7 : 4 fois) b002_04 | proche (0.59, première ~ respire bd) | proche (0.55, dernière ~ debout bd) |
| b · b042_05 (6 : 2 fois, 7 : 4 fois) b002_05 | proche (0.42, première ~ debout b) | proche (0.44, dernière ~ respire b) |
| bg · b042_06 (6 : 2 fois, 7 : 4 fois) b002_06 | proche (0.59, première ~ respire bg) | proche (0.55, dernière ~ debout bg) |
| g · b042_07 (6 : 2 fois, 7 : 4 fois) b002_07 | proche (0.53, première ~ respire g) | proche (0.70, dernière ~ debout g) |
| hg · b042_08 (6 : 2 fois, 7 : 4 fois) b002_08 | oui (0.83, première ~ respire hg) | proche (0.77, dernière ~ respire hg) |

## 08-carapace

| case | avant | après |
| --- | --- | --- |
| h · b100_02 b080_01 | proche (0.69, première ~ respire h) ; c'est la sortie jouée à l'envers | proche (0.69, dernière ~ respire h) |
| hd · b100_03 b089_01 | oui (0.82, première ~ respire hd) ; c'est la sortie jouée à l'envers | oui (0.82, dernière ~ respire hd) |
| d · b100_04 b088_01 | proche (0.45, première ~ respire d) ; c'est la sortie jouée à l'envers | proche (0.45, dernière ~ respire d) |
| bd · b100_05 b092_01 | proche (0.42, première ~ respire bd) ; c'est la sortie jouée à l'envers | proche (0.42, dernière ~ respire bd) |
| b · b100_06 b097_01 | non (0.23, première ~ respire b) ; c'est la sortie jouée à l'envers | non (0.23, dernière ~ respire b) |
| bg · b100_07 b096_01 | proche (0.42, première ~ respire bg) ; c'est la sortie jouée à l'envers | proche (0.42, dernière ~ respire bg) |
| g · b100_08 b101_01 | proche (0.45, première ~ respire g) ; c'est la sortie jouée à l'envers | proche (0.45, dernière ~ respire g) |
| hg · b100_09 b100_01 | oui (0.82, première ~ respire hg) ; c'est la sortie jouée à l'envers | oui (0.82, dernière ~ respire hg) |

## 09-carapace-culbute

| case | avant | après |
| --- | --- | --- |
| b042_09 | non (0.16, frame 4 ~ respire h) | non (0.16, frame 4 ~ respire h) |
| b042_10 | non (0.14, frame 8 ~ respire hd) | non (0.14, frame 8 ~ respire hd) |
| b042_11 | non (0.12, frame 7 ~ respire hd) | non (0.12, frame 7 ~ respire hd) |
| b042_12 | non (0.15, frame 1 ~ respire hg) | non (0.15, frame 1 ~ respire hg) |
| b042_13 | non (0.18, frame 5 ~ respire h) | non (0.18, frame 5 ~ respire h) |
| b042_14 | non (0.15, frame 1 ~ respire hd) | non (0.15, frame 1 ~ respire hd) |
| b042_15 | non (0.12, frame 7 ~ respire hg) | non (0.12, frame 7 ~ respire hg) |
| b042_16 | non (0.14, frame 8 ~ respire hg) | non (0.14, frame 8 ~ respire hg) |

## 10-rit

| case | avant | après |
| --- | --- | --- |
| b039_05 b046_01 b024_01 b024_02 | non (0.34, première ~ respire b) | non (0.18, dernière ~ respire b) |

## 10bis-mange-un-champignon-et-rit

| case | avant | après |
| --- | --- | --- |
| b039_02 b039_03 b039_04 b039_05 b046_01 b024_01 b024_02 | non (0.35, première ~ respire b) | non (0.18, dernière ~ respire b) |

## 11-tombe-a-plat-ventre

| case | avant | après |
| --- | --- | --- |
| b069_01 b069_02 b069_03 | non (0.23, première ~ respire b) | non (0.07, dernière ~ respire b) |

## 12-livre

| case | avant | après |
| --- | --- | --- |
| b071_01 b071_02 b071_04 b071_03 b071_05 | proche (0.48, première ~ respire h) | proche (0.52, dernière ~ debout b) |

## 13-leve-le-poing

| case | avant | après |
| --- | --- | --- |
| b065_01 b065_02 | non (0.21, première ~ respire bd) | non (0.19, dernière ~ debout b) |

## 14-gros

| case | avant | après |
| --- | --- | --- |
| s'assoit puis se relève · b090_01 b090_02 b148_06 | oui (0.93, première ~ debout b) | oui (1.00, dernière ~ debout b) |
| s'assoit · b133_01 b133_02 | non (0.29, première ~ debout b) | non (0.22, dernière ~ debout b) |
| s'assoit · b119_01 b119_02 | proche (0.41, première ~ debout b) | non (0.28, dernière ~ respire b) |
| s'arrondit les poings au sol · b128_02 | non (0.17, première ~ respire b) | non (0.22, dernière ~ debout b) |
| se tasse et ouvre la gueule (poings au sol) · b128_01 | non (0.18, frame 4 ~ respire b) | non (0.18, frame 4 ~ respire b) |
| crie les poings au sol · b133_04 | non (0.26, frame 1 ~ debout b) | non (0.26, frame 1 ~ debout b) |
| parle en agitant les bras · b066_01 | non (0.25, frame 1 ~ debout b) | non (0.25, frame 1 ~ debout b) |
| se gratte la tête · b163_01 | non (0.20, frame 50 ~ respire b) | non (0.20, frame 50 ~ respire b) |
| ouvre les mains · b133_03 | non (0.24, frame 2 ~ respire b) | non (0.24, frame 2 ~ respire b) |
| regarde autour de lui · b120_01 | non (0.29, frame 16 ~ debout b) | non (0.29, frame 16 ~ debout b) |
| crie · b119_03 | non (0.28, frame 3 ~ respire b) | non (0.28, frame 3 ~ respire b) |
| cligne des yeux · b066_02 | non (0.22, frame 1 ~ debout b) | non (0.22, frame 1 ~ debout b) |
| ouvre grand la gueule et rugit, puis la referme · b109_01 b109_02 | proche (0.41, première ~ debout b) | proche (0.41, dernière ~ debout b) |
| bâille, s'assoupit, se réveille en sursaut · b117_01 | oui (0.93, première ~ debout b) | non (0.40, dernière ~ debout b) |
| debout les bras levés (une image) · b007_01 | non (0.17, première ~ debout b) | non (0.17, dernière ~ debout b) |
| g · à plat ventre, se soulève, avance à quatre pattes · b107_01 b107_02 b121_05 | non (0.12, première ~ respire g) | proche (0.48, dernière ~ debout g) |
| g · à quatre pattes, couleurs pâlies · b121_01 | proche (0.50, frame 1 ~ respire g) | proche (0.50, frame 1 ~ respire g) |

## 15-boule-a-pics

| case | avant | après |
| --- | --- | --- |
| b073_01 · dans le jeu : h · et b, à l'envers | non (0.22, frame 1 ~ respire h) | non (0.22, frame 1 ~ respire h) |
| b073_02 · dans le jeu : hd · et bg, à l'envers | non (0.21, frame 2 ~ respire h) | non (0.21, frame 2 ~ respire h) |
| b073_03 · dans le jeu : d · et g, à l'envers | non (0.19, frame 2 ~ respire h) | non (0.19, frame 2 ~ respire h) |
| b073_04 · dans le jeu : bd · et hg, à l'envers | non (0.21, frame 2 ~ respire h) | non (0.21, frame 2 ~ respire h) |
| b073_10 · pas dans le jeu | non (0.22, frame 1 ~ respire h) | non (0.22, frame 1 ~ respire h) |
| b073_11 · pas dans le jeu | non (0.22, frame 1 ~ respire h) | non (0.22, frame 1 ~ respire h) |
| b073_12 · pas dans le jeu | non (0.22, frame 1 ~ respire h) | non (0.22, frame 1 ~ respire h) |

## 16-culbute

| case | avant | après |
| --- | --- | --- |
| h · b073_17 | non (0.29, frame 1 ~ respire h) | non (0.29, frame 1 ~ respire h) |
| hd · b073_18 | non (0.24, frame 4 ~ respire hd) | non (0.24, frame 4 ~ respire hd) |
| d · b073_19 | non (0.23, frame 1 ~ respire d) | non (0.23, frame 1 ~ respire d) |
| bd · b073_20 | non (0.20, frame 4 ~ respire hg) | non (0.20, frame 4 ~ respire hg) |
| b · b073_21 | non (0.21, frame 3 ~ respire h) | non (0.21, frame 3 ~ respire h) |
| bg · b073_22 | non (0.20, frame 4 ~ respire hd) | non (0.20, frame 4 ~ respire hd) |
| g · b073_23 | non (0.23, frame 1 ~ respire g) | non (0.23, frame 1 ~ respire g) |
| hg · b073_24 | non (0.24, frame 4 ~ respire hg) | non (0.24, frame 4 ~ respire hg) |

## 17-tombe-du-ciel

| case | avant | après |
| --- | --- | --- |
| b077_02 b082_01 | non (0.30, première ~ respire h) | non (0.23, dernière ~ respire h) |

## 18-se-releve

| case | avant | après |
| --- | --- | --- |
| b175_01 b175_02 | non (0.09, première ~ respire b) | oui (0.99, dernière ~ debout b) |
| b166_01 b169_01 | non (0.08, première ~ respire b) | oui (1.00, dernière ~ debout b) |

## 19-pousse

| case | avant | après |
| --- | --- | --- |
| d · b020_01 b006_01 | proche (0.59, première ~ debout d) | proche (0.47, dernière ~ respire d) |
| g · b020_02 b006_02 | proche (0.59, première ~ debout g) | proche (0.47, dernière ~ respire g) |

## 20-rugit-de-profil

| case | avant | après |
| --- | --- | --- |
| d · b043_02 | proche (0.61, première ~ debout d) | non (0.13, dernière ~ respire d) |
| g · b043_06 | proche (0.61, première ~ debout g) | non (0.13, dernière ~ debout hg) |

## 21-buisson

| case | avant | après |
| --- | --- | --- |
| b118_01 b126_01 b127_01 b127_02 b127_03 b136_01 | non (0.08, première ~ respire h) | non (0.24, dernière ~ respire b) |

## 22-etendu-se-debat

| case | avant | après |
| --- | --- | --- |
| b147_05 | non (0.12, frame 3 ~ respire b) | non (0.12, frame 3 ~ respire b) |
| b147_06 | non (0.23, frame 2 ~ debout b) | non (0.23, frame 2 ~ debout b) |
| b147_02 b147_03 b147_04 | non (0.13, frame 9 ~ respire b) | non (0.13, frame 9 ~ respire b) |

## 23-poings-serres

| case | avant | après |
| --- | --- | --- |
| h · b021_01 | proche (0.45, frame 1 ~ respire h) | proche (0.45, frame 1 ~ respire h) |
| d · b021_02 | non (0.32, frame 1 ~ respire d) | non (0.32, frame 1 ~ respire d) |
| b · b021_03 | non (0.35, frame 1 ~ respire b) | non (0.35, frame 1 ~ respire b) |
| g · b021_04 | non (0.32, frame 1 ~ respire g) | non (0.32, frame 1 ~ respire g) |
| bd · b124_01 | non (0.17, frame 1 ~ debout b) | non (0.17, frame 1 ~ debout b) |
| bd · b125_01 | non (0.22, frame 1 ~ debout b) | non (0.22, frame 1 ~ debout b) |
| bd · b131_01 | non (0.18, frame 1 ~ debout b) | non (0.18, frame 1 ~ debout b) |

## 24-avale-une-boule

| case | avant | après |
| --- | --- | --- |
| b039_02 b039_03 | non (0.35, première ~ respire b) | non (0.35, dernière ~ respire b) |

## 25-avale-une-carapace

| case | avant | après |
| --- | --- | --- |
| b143_02 b143_03 b143_04 | non (0.22, première ~ respire b) | non (0.26, dernière ~ respire b) |

## 26-bouffees-de-profil

| case | avant | après |
| --- | --- | --- |
| d · b138_02 b138_01 | proche (0.55, première ~ respire d) | proche (0.56, dernière ~ respire d) |
| g · b141_02 b141_01 | proche (0.55, première ~ respire g) | proche (0.56, dernière ~ respire g) |

## 27-pleure

| case | avant | après |
| --- | --- | --- |
| b142_03 | non (0.35, frame 23 ~ respire b) | non (0.35, frame 23 ~ respire b) |

## 28-joint-les-mains-et-ricane

| case | avant | après |
| --- | --- | --- |
| b008_01 b008_02 b008_03 b008_04 | proche (0.49, première ~ debout b) | non (0.26, dernière ~ respire b) |

## 29-bras-croises

| case | avant | après |
| --- | --- | --- |
| b012_01 b012_02 | non (0.24, première ~ respire b) | proche (0.48, dernière ~ respire b) |
| b051_01 b050_01 b050_02 | non (0.32, première ~ debout b) | proche (0.52, dernière ~ debout b) |

## 30-tend-le-bras

| case | avant | après |
| --- | --- | --- |
| b · b054_01 b054_02 | proche (0.65, première ~ debout b) | non (0.36, dernière ~ debout b) |
| hg · b094_01 b094_02 | proche (0.45, première ~ respire hg) | non (0.23, dernière ~ respire hg) |

## 31-rugit-accroupi

| case | avant | après |
| --- | --- | --- |
| h · b035_01 | proche (0.74, première ~ respire h) | proche (0.74, dernière ~ respire h) |
| d · b044_01 | non (0.40, première ~ debout d) | non (0.40, dernière ~ debout d) |
| b · b035_02 | non (0.36, première ~ debout b) | non (0.36, dernière ~ debout b) |
| g · b044_02 | non (0.40, première ~ debout g) | non (0.40, dernière ~ debout g) |
| b · b162_01 b162_02 | non (0.34, première ~ debout b) | non (0.38, dernière ~ respire b) |
| d · b072_01 b072_02 | non (0.28, première ~ respire d) | non (0.26, dernière ~ respire d) |
| g · b072_03 b072_04 | non (0.28, première ~ respire g) | non (0.26, dernière ~ respire g) |

## 32-parle

| case | avant | après |
| --- | --- | --- |
| h · b036_01 | proche (0.75, frame 2 ~ debout h) | proche (0.75, frame 2 ~ debout h) |
| d · b045_01 | proche (0.58, frame 1 ~ debout d) | proche (0.58, frame 1 ~ debout d) |
| b · b036_02 | proche (0.56, frame 1 ~ debout b) | proche (0.56, frame 1 ~ debout b) |
| g · b045_02 | proche (0.58, frame 1 ~ debout g) | proche (0.58, frame 1 ~ debout g) |
| h · b047_01 | proche (0.75, frame 1 ~ respire h) | proche (0.75, frame 1 ~ respire h) |
| b · b047_02 | proche (0.56, frame 1 ~ debout b) | proche (0.56, frame 1 ~ debout b) |
| b · b053_02 | proche (0.51, frame 4 ~ respire b) | proche (0.51, frame 4 ~ respire b) |
| b · b053_03 | proche (0.50, frame 4 ~ debout b) | proche (0.50, frame 4 ~ debout b) |
| b · b059_01 | non (0.35, frame 2 ~ debout b) | non (0.35, frame 2 ~ debout b) |
| bd · b052_02 b052_03 | proche (0.57, frame 1 ~ debout bd) | proche (0.57, frame 1 ~ debout bd) |

## 33-boxe

| case | avant | après |
| --- | --- | --- |
| h · b070_01 | proche (0.48, première ~ respire h) | proche (0.41, dernière ~ respire h) |
| d · b070_02 | proche (0.46, première ~ debout d) | non (0.17, dernière ~ debout d) |
| b · b070_03 | proche (0.42, première ~ debout b) | non (0.28, dernière ~ respire b) |
| g · b070_04 | proche (0.46, première ~ debout g) | non (0.17, dernière ~ debout g) |

## 34-poing-au-ciel-et-rage

| case | avant | après |
| --- | --- | --- |
| g · b074_05 b079_01 b074_01 b074_02 | non (0.24, première ~ debout g) | non (0.29, dernière ~ debout g) |
| d · b111_02 b116_01 b111_02 b108_01 b108_02 | non (0.24, première ~ debout d) | non (0.29, dernière ~ debout d) |
| g · b074_03 | non (0.26, première ~ respire g) | non (0.27, dernière ~ respire g) |
| g · b074_04 | non (0.30, première ~ respire g) | non (0.30, dernière ~ respire g) |
| d · b111_01 | non (0.30, première ~ respire d) | non (0.30, dernière ~ respire d) |
| d · b112_01 | non (0.25, première ~ respire d) | non (0.27, dernière ~ respire d) |
| b · b056_01 | proche (0.41, première ~ respire b) | proche (0.43, dernière ~ respire b) |

## 35-grand-coup-de-poing

| case | avant | après |
| --- | --- | --- |
| g · b157_01 | proche (0.45, première ~ debout g) | non (0.18, dernière ~ debout g) |
| d · b157_02 | proche (0.45, première ~ debout d) | non (0.18, dernière ~ debout d) |

## 36-saute-sur-place

| case | avant | après |
| --- | --- | --- |
| b176_01 | non (0.24, première ~ respire b) | non (0.14, dernière ~ respire b) |

## 37-blesse

| case | avant | après |
| --- | --- | --- |
| se redresse · b146_01 | non (0.25, frame 6 ~ debout b) | non (0.25, frame 6 ~ debout b) |
| crie · b170_01 | non (0.34, frame 2 ~ debout b) | non (0.34, frame 2 ~ debout b) |
| parle · b170_05 | non (0.36, frame 3 ~ debout b) | non (0.36, frame 3 ~ debout b) |
| regarde · b170_02 | non (0.23, frame 17 ~ debout b) | non (0.23, frame 17 ~ debout b) |
| tourne la tête · b170_04 | non (0.23, frame 1 ~ debout b) | non (0.23, frame 1 ~ debout b) |
| ouvre la main · b170_03 | non (0.29, frame 6 ~ debout b) | non (0.29, frame 6 ~ debout b) |

## 38-regarde-a-gauche-et-a-droite

| case | avant | après |
| --- | --- | --- |
| b137_01 | proche (0.43, frame 1 ~ debout b) | proche (0.43, frame 1 ~ debout b) |

## 39-se-tourne-et-crie

| case | avant | après |
| --- | --- | --- |
| d · b155_01 b156_01 b158_01 b152_01 | non (0.34, première ~ debout b) | proche (0.54, dernière ~ respire d) |

## 40-abat-le-bras

| case | avant | après |
| --- | --- | --- |
| g · b159_01 | non (0.29, frame 3 ~ debout g) | non (0.29, frame 3 ~ debout g) |
| d · b159_01 en miroir · (b161_01 en est le miroir, sans la frame 1) | non (0.29, frame 3 ~ debout d) | non (0.29, frame 3 ~ debout d) |

## 41-rugit-bras-ecartes

| case | avant | après |
| --- | --- | --- |
| h · b055_01 | non (0.32, frame 3 ~ respire h) | non (0.32, frame 3 ~ respire h) |
| b · b055_02 | non (0.28, frame 2 ~ respire b) | non (0.28, frame 2 ~ respire b) |
| h · b102_01 | non (0.32, frame 3 ~ respire h) | non (0.32, frame 3 ~ respire h) |
| b · b102_02 | non (0.28, frame 2 ~ respire b) | non (0.28, frame 2 ~ respire b) |
| b · b167_01 | non (0.34, frame 1 ~ respire b) | non (0.34, frame 1 ~ respire b) |

## 42-se-gonfle-et-se-tourne

| case | avant | après |
| --- | --- | --- |
| g · b135_03 b135_04 | non (0.28, première ~ respire b) | non (0.22, dernière ~ debout g) |

## 43-sursaute-et-sourit

| case | avant | après |
| --- | --- | --- |
| b164_01 | non (0.28, première ~ debout b) | non (0.36, dernière ~ respire b) |

## 44-se-debat-en-tombant

| case | avant | après |
| --- | --- | --- |
| g · b151_01, 1 à 18 | non (0.18, première ~ respire bg) | non (0.17, dernière ~ respire b) |
| d · b151_01, 28 à 36 | non (0.18, première ~ respire bd) | non (0.18, dernière ~ respire bd) |

## 45-etale-se-redresse-et-boude

| case | avant | après |
| --- | --- | --- |
| b151_01, 19 à 27 · b142_01 | non (0.15, première ~ respire b) | non (0.26, dernière ~ respire b) |
