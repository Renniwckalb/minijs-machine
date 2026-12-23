# minijs-machine

Machine virtuelle à pile pour un mini-JavaScript, qui s'exécute dans le navigateur. Elle permet d'exécuter pas à pas un programme écrit en instructions de type assembleur, et de visualiser la pile, les contextes, les clôtures et les objets.

## Lancer le projet

Version PHP (recommandée), depuis la racine du projet :

```
php -S localhost:8000
```

Puis ouvrir http://localhost:8000/index.php.

Version statique : ouvrir `index.html` dans un navigateur. Cette version ne relit pas le code enregistré dans l'URL.

Une connexion internet est nécessaire : jQuery et jQuery UI sont chargés depuis un CDN.

## Utilisation

Écrire le programme dans la zone de texte, puis cliquer sur **Charger**. Les commandes suivantes apparaissent :

| Commande | Effet |
| --- | --- |
| Un pas | Exécute une instruction |
| Lancer | Exécute le programme depuis le début jusqu'à la fin |
| Reculer | Annule la dernière instruction |
| Etape | Exécute le nombre d'instructions saisi, depuis le début |
| Redessiner | Replace les éléments à leur position de base |
| Masquer fleche | Affiche ou masque chaque type de flèche |

Les blocs affichés peuvent être déplacés à la souris. Au chargement, le code est encodé dans le paramètre `code` de l'URL, ce qui permet de le partager avec la version PHP.

## Langage

Une instruction par ligne, avec ses arguments séparés par des espaces. Un label s'écrit `nom:` et un commentaire commence par `#`.

```
# calcule 1 + 2
DecVar x
CsteNb 1
SetVar x
GetVar x
CsteNb 2
AddiNb
Halt
```

La liste des instructions reconnues est dans `js/analyse/lexer.js`, et leur effet dans `js/execution/interpreter.js`.

## Structure

```
index.html        version statique
index.php         version PHP, lit le code depuis l'URL
css/              styles
js/analyse/       lexer et parser
js/execution/     interpréteur
js/affichage/     interface et tracé des flèches
js/structures/    contextes, clôtures, continuations, objets
js/utilitaires/   collections itérables à références faibles
js/bonus/         easter egg
```

## Crédits et licence

Le lexer, l'interpréteur et l'affichage portent la mention CC-BY-SA (c) 2024 Flavien Breuvart.
