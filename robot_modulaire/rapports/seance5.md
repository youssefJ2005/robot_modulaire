# Rapport de la séance 5

**Projet :** Robot modulaire à modules interchangeables
**Auteur :** Youssef JEMAI
**Date :** 4 décembre 2026

## 1. Objectif de la séance

- Concevoir en 3D (Fusion 360) le **module de la caméra** orientable par deux servomoteurs, avec les deux axes de rotation passant par le centre de la caméra.
- **Agrandir le module principal** pour pouvoir y installer et câbler la Raspberry Pi 5 et les deux Arduino.
- Concevoir le **module nautique** : une coque sous le robot, reliée au module principal par 4 attachements.

---

## 2. Module caméra

**1. Support de l'arbre** : fixé sur le module principal, il retient l'arbre du servo 1, qui reste immobile.

<img src="../assets/photos/seance5_support_arbre_servo1.png" alt="Support de l'arbre du servo 1" width="380">

**2. Fourche** : elle porte les deux servomoteurs. Le servo 1, retourné, a son arbre emboîté dans le support ; le servo 2 est vissé sur le montant droit.

<img src="../assets/photos/seance5_fourche.png" alt="La fourche" width="380">

**3. Palonnier** : monté sur l'arbre du servo 2, il transmet sa rotation au berçeau.

<img src="../assets/photos/seance5_palonnier_servo2.png" alt="Palonnier du servo 2" width="260">

**4. Berçeau** : il porte la caméra. Il est tenu à droite par le palonnier et à gauche par une vis qui sert de pivot dans le montant de la fourche.

<img src="../assets/photos/seance5_berceau.png" alt="Le berçeau" width="380">

### Fonctionnement

- **Panoramique (gauche / droite)** : l'arbre du servo 1 étant bloqué dans le support, c'est le servo qui tourne, avec la fourche et tout ce qu'elle porte.
- **Inclinaison (haut / bas)** : le servo 2 fait tourner le berçeau entre les deux montants.
- Les deux axes se **croisent au centre de la caméra** : elle s'oriente sans se déplacer.

### Assemblage final

<img src="../assets/photos/seance5_assemblage_camera.png" alt="Assemblage final du module caméra" width="450">

*Support (gris), fourche (jaune), berçeau (rouge), servos (bleu) et caméra*

<img src="../assets/photos/seance5_camera_sur_module.png" alt="Le module caméra monté sur le module principal" width="450">

*Le module caméra monté sur la trappe du module principal (partie 3)*

---

## 3. Agrandissement du module principal pour loger les cartes

### Pourquoi ce changement était obligatoire

L'ancien module (220 × 160 × 160 mm) **ne pouvait pas recevoir son électronique** :

- les alvéoles des modules occupent les côtés : il ne restait à l'intérieur qu'un **couloir de 30 mm de large**, alors que les cartes font **53 à 56 mm** de large ;
- les cartes ne pouvaient donc pas être posées à plat, et il n'y avait pas de place pour les connecteurs et les câbles ;
- le module n'avait **pas d'ouverture adaptée** pour introduire les cartes, les brancher ou les réparer.

| Cartes | Dimensions (mm) |
|---|---|
| Raspberry Pi 5 | 85 × 56 |
| Arduino Mega | 101,6 × 53,3 |
| Arduino Uno | 68,6 × 53,3 |
| Pilote de moteurs (L298N proposé, × 2) | 43 × 43 × 27 |

### Ce qui a été modifié (Fusion 360)

| | Avant | Après |
|---|---|---|
| Largeur du module principal | 160 mm | **200 mm** |
| Couloir intérieur | 30 mm | **70 mm** |
| Accès aux cartes | pas d'ouverture adaptée | **trappe** de 145 × 68 mm sur le dessus |
| Fixation des cartes | aucune | **support à 3 étages** avec entretoises |
| Écartement des plots de la coque | 100 mm | **140 mm** |

La longueur (220 mm), la hauteur (160 mm) et la taille des alvéoles ne changent pas : les autres modules restent compatibles.

**Support de cartes :** c'est une **pièce à part**, modélisée dans sa propre conception Fusion (et non dans celle du module). Il est formé de trois plateaux reliés par 4 tiges filetées M3. Il se câble à l'extérieur, puis se descend d'un seul bloc par la trappe.

<img src="../assets/photos/seance5_support_cartes.png" alt="Le support à 3 étages avec les cartes" width="500">

*De bas en haut : place de la batterie (rose), Arduino Mega, Arduino Uno et un pilote, Raspberry Pi 5 et le second pilote (pilotes et batterie représentés par des volumes)*

**Montage dans le module :** la trappe se visse avec 4 vis ; elle a des fentes d'aération au-dessus de la Raspberry Pi et une fente pour la nappe de la caméra.

<img src="../assets/photos/seance5_trappe.png" alt="La trappe ouverte et le support en place" width="500">

**Câblage facilité :** encoches sur les côtés des plateaux pour faire passer les fils, prises USB tournées vers l'avant (zone libre), et couloir relié au milieu du module pour aller vers les capteurs et les modules.

Dans Fusion 360, il n'y a pas de collision entre les cartes, le support, la trappe et le module. Rien n'est encore imprimé : les fixations restent à vérifier avec les vraies cartes.

---

## 4. Module nautique

**1. Coque** : le grand bateau placé sous le robot (300 × 240 mm), à étrave pointue. Elle est faite de deux pièces à imprimer : la **coque creuse** et le **pont**, dont les 4 plots à rails reçoivent les attachements. Ses plots ont été écartés à 140 mm pour suivre la nouvelle largeur du module. Les 2 hélices seront dessous.

La coque a aussi été **redessinée pour être plus agréable à l'œil** : coins arrière et fond arrondis, proue plus pleine (les plots avant restent ainsi sur le pont), pavois à ligne courbe tout autour du pont, plots aux angles adoucis et couleurs (carène rouge, bande bleu marine, pont bois).

<img src="../assets/photos/seance5_coque_bateau.png" alt="La coque et son pont" width="450">

**2. Attachements (× 4)** : ils glissent sur les rails de la coque (rainures du dessous) et dans les rainures du module principal (rails du dessus). Ils contiennent le **câblage**, de **petites batteries** et le **pilote des hélices**.

<img src="../assets/photos/seance5_attachement_flottant.png" alt="Un attachement" width="300">

**3. Module principal** : les 4 attachements occupent les alvéoles des coins. Les 2 alvéoles du milieu restent libres pour d'autres modules.

<img src="../assets/photos/seance5_module_principal_alveoles.png" alt="Le module principal et ses alvéoles" width="420">

### Fonctionnement

- **Montage** : les attachements dans le module principal, puis la coque sous les attachements.
- **Branchement** : par **connecteurs**, entre la coque, les attachements et le module principal.
- **Déplacement** avec les 2 hélices, sans gouvernail :

| Hélice gauche | Hélice droite | Mouvement |
|---|---|---|
| tourne | tourne | avance |
| à l'arrêt | tourne | tourne à gauche |
| tourne | à l'arrêt | tourne à droite |
| à l'arrêt | à l'arrêt | arrêt |

### Câblage

<img src="../assets/photos/seance5_cablage_bateau.png" alt="Câblage du module nautique" width="650">

| Liaison | Fils |
|---|---|
| Arduino Uno → pilote (dans les attachements) | PWM, digital, 5 V, GND |
| Petites batteries → pilote | alimentation des moteurs et GND |
| Pilote → moteurs des hélices (dans la coque) | moteur + et moteur − pour chaque hélice |

### Assemblage final

<img src="../assets/photos/seance5_assemblage_bateau_coque.png" alt="Assemblage final du module nautique" width="450">

*Module principal (beige) avec sa trappe (bleu), attachements (vert) et coque (rouge, bleu marine, pont bois)*

### Estimation de la masse

Les pièces ne sont pas encore pesées : la masse est **estimée**.

**Pièces imprimées** : Fusion 360 donne le volume V (cm³) et la surface S (cm²) de chaque pièce. L'impression est supposée en PETG (1,27 g/cm³), avec des parois pleines de 1,2 mm et un remplissage de 15 % :

- volume des parois : Vp = le plus petit entre V et S × 0,12 ;
- masse (g) = 1,27 × [Vp + 0,15 × (V − Vp)].

Exemple pour le pont (V = 545, S = 1792) : Vp = 215 cm³, donc masse = 1,27 × (215 + 0,15 × 330) ≈ 336 g.

| Pièce imprimée | V (cm³) | S (cm²) | Masse (g) |
|---|---|---|---|
| Module principal (élargi) | 1202 | 4888 | 862 |
| Trappe | 27 | 235 | 34 |
| Support de cartes (3 étages) | 77 | 719 | 98 |
| Coque | 253 | 2555 | 322 |
| Pont et plots | 545 | 1792 | 336 |
| 4 attachements | 4 × 144 | 4 × 251 | 240 |

**Composants** : valeurs indicatives pour les cartes, forfaits avec marge pour ce qui n'est pas encore choisi.

| Composant | Masse (g) | Origine |
|---|---|---|
| Raspberry Pi 5 (avec refroidisseur) | 70 | valeur indicative |
| Arduino Mega | 37 | valeur indicative |
| Arduino Uno | 25 | valeur indicative |
| Module caméra (caméra, 2 servos, pièces imprimées) | 90 | estimation avec marge |
| 4 capteurs ultrasons | 40 | forfait |
| Câbles | 150 | forfait |
| Écran | 250 | forfait |
| Batteries principales | 350 | forfait |
| Pilote des hélices et petites batteries | 150 | forfait |
| 2 moteurs et hélices | 100 | forfait |

**Total ≈ 3,15 kg** (1,89 kg de pièces imprimées et 1,26 kg de composants), contre 2,93 kg avant l'agrandissement : la **limite de 3 kg est dépassée** d'environ 150 g. Une piste est d'imprimer le module avec des parois de 0,8 mm au lieu de 1,2 mm (environ 210 g de moins). Les lasers, la centrale inertielle, les capteurs d'eau et de température, le micro et les pilotes placés dans le module ne sont pas comptés.

**Flottaison (calcul avec des masses estimées) :** enfoncement d'environ 51 mm (49 mm avant). La stabilité est d'environ +9 mm avec la batterie principale au fond de la coque, mais seulement d'environ +2 mm avec la batterie dans le module : avec le module nautique, elle doit donc aller **au fond de la coque**.

**Reste à faire sur le modèle :**
- modéliser les hélices et leurs supports, les connecteurs, les passages de fils et le logement de l'électronique dans les attachements ;
- fixer le pont sur la coque et prévoir le logement de la batterie au fond de la coque ;
- découper la coque et le pont, trop grands pour le plateau d'impression ;
- ramener la masse sous 3 kg, faire valider les largeurs (coque 24 cm, module 20 cm) et peser les pièces.

---

## 5. Avancement

- **Module caméra** : conçu et assemblé dans Fusion 360 (support de l'arbre, fourche, palonnier, berçeau), avec les deux axes passant par le centre de la caméra ; impression et essais dans le rapport de la séance 6.
- **Module principal** : élargi à 200 mm, avec trappe et support à 3 étages pour la Raspberry Pi 5, les deux Arduino et les pilotes (partie 3) ; pas encore imprimé. La fixation du module caméra sur la trappe reste à modéliser.
- **Module nautique** : coque et attachements modélisés dans Fusion 360 ; hélices, connecteurs et électronique pas encore modélisés. Rien n'est fabriqué ni testé dans l'eau.
