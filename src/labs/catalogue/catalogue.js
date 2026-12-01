import Installation from "../01_Installation/Installation";
import Structure from "../02_Structure/Structure";

function Component(){

}

// Dans ce tableau on a : name, title, concept, description, Demo
 const lessons = [
  [
    'installation',
    'Démarrer avec Vite',
    'Installation',
    'Lancez le projet React et repérez le rôle de Vite, de React et de Tailwind. Modifiez une phrase dans le code pour observer la mise à jour dans le navigateur.',
    Installation,
  ],
  [
    'structure',
    'La bibliothèque de classe',
    'Structure des dossiers',
    'Une fiche de lecture sépare les données du composant qui les affiche. Suivez les imports pour repérer où modifier le livre et où modifier la présentation.',
    Structure,
  ],
  [
    'hello-world',
    'Bienvenue à Dakar',
    'Hello World',
    'Une fonction React renvoie un premier bloc d’interface. Repérez comment le point d’entrée monte l’application et comment le composant Welcome produit le titre.',
    Component,
  ],
  [
    'jsx',
    'Les places de l’atelier',
    'Les bases de JSX',
    'Les accolades JSX affichent les propriétés d’un objet et calculent le nombre de places restantes. Changez la capacité de l’atelier et comparez le résultat.',
    Component,
  ],
  [
    'props',
    'Deux formations, une carte',
    'Props',
    'Deux formations utilisent le même composant de carte. Chaque appel lui transmet un titre, un niveau et une durée via ses props.',
    Component,
  ],
  [
    'attributs-dynamiques',
    'Le statut d’une commande',
    'Attributs dynamiques',
    'Deux repas sont en préparation. Passez la commande à « Prête à retirer », puis à « Annulée ». Le texte et la couleur suivent le statut grâce à une classe Tailwind choisie dans le code.',
    Component,
  ],
  [
    'evenements',
    'Choisir un créneau',
    'Événements',
    'Deux boutons appellent le même gestionnaire de clic avec des horaires différents. Observez le message que React met à jour après chaque clic.',
    Component,
  ],
  [
    'usestate',
    'Le compteur de réservations',
    'useState',
    'L’atelier photo accueille huit personnes. Réservez deux places et vérifiez que le plan et le compteur changent ensemble. À huit, le bouton d’ajout se désactive. Le nombre de réservations est conservé avec useState.',
    Component,
  ],
  [
    'listes',
    'Le programme du jour',
    'Listes et clés',
    'Le programme affiche les ateliers avec leur heure et leur salle. Inversez l’ordre des lignes, puis repérez dans le code comment map les construit et comment chaque clé identifie le même atelier après le changement.',
    Component,
  ],
  [
    'rendu-conditionnel',
    'Le rendez-vous au centre',
    'Rendu conditionnel',
    'Changez la disponibilité du créneau et confirmez un rendez-vous. Les conditions JSX choisissent le message et le bouton à afficher.',
    Component,
  ],
  [
    'formulaires',
    'Inscription à un parcours',
    'Formulaires contrôlés',
    'Inscrivez Awa au parcours Data. Essayez d’abord avec une adresse incomplète, puis corrigez-la pour obtenir la confirmation. React garde les valeurs des champs et valide la saisie à l’envoi.',
    Component,
  ],
  [
    'etat-partage',
    'La billetterie du festival',
    'Remonter l’état',
    'Vous achetez trois billets à 2 500 FCFA pour le festival. Passez de deux à trois billets et vérifiez le total de 7 500 FCFA. Le parent garde la quantité et la transmet au sélecteur et au récapitulatif.',
    Component,
  ],
  [
    'callbacks',
    'La checklist du formateur',
    'Callbacks',
    'Chaque ligne signale au parent quelle tâche retirer en appelant une fonction reçue par prop. Le parent filtre le tableau et actualise la liste.',
    Component,
  ],
  [
    'useeffect',
    'Le chronomètre de séance',
    'useEffect',
    'Démarrez et mettez en pause le chronomètre. L’effet crée un intervalle pendant la lecture et le nettoie à la pause ou au démontage du composant.',
    Component,
  ],
  [
    'usememo',
    'Le total par catégorie',
    'useMemo',
    'Filtrez des achats et calculez leur total. useMemo peut réutiliser le résultat du calcul lorsque la catégorie reste identique, par exemple pendant l’ouverture du détail.',
    Component,
  ],
  [
    'usecallback',
    'Le carnet de favoris',
    'useCallback',
    'La note et le compteur ont des états distincts. useCallback conserve la référence de la fonction transmise au bouton mémoïsé pendant que vous écrivez.',
    Component,
  ],
  [
    'useref',
    'Le code de retrait',
    'useRef',
    'Cliquez sur le bouton pour placer le curseur dans le champ. La référence donne accès à l’élément HTML après son montage.',
    Component,
  ],
  [
    'hook-personnalise',
    'Le brouillon retrouvé',
    'Hooks personnalisés',
    'Un hook encapsule la lecture et l’écriture dans localStorage. Saisissez un brouillon et rechargez la page pour vérifier sa restauration.',
    Component,
  ],
  [
    'context',
    'Le panier partagé',
    'Context API',
    'Les boutons et le récapitulatif lisent le même panier à travers un Provider. Ajoutez un article pour voir les deux zones collaborer via le contexte.',
    Component,
  ],
  [
    'usereducer',
    'Le stock de claviers',
    'useReducer',
    'Réceptionnez ou vendez des claviers. Les boutons envoient des actions et une fonction pure calcule le nouvel état du stock.',
    Component,
  ],
  [
    'performance',
    'Observer les rendus',
    'Performance et rendu',
    'Actualisez le composant parent avec et sans React.memo. Les outils React permettent de comparer les rendus des lignes dont les props gardent la même référence.',
    Component,
  ],
  [
    'api',
    'Les ateliers du réseau',
    'Chargement de données',
    'Récupérez les ateliers via fetch et observez les états de chargement, de succès et d’erreur. Le jeu de données JSON est fourni avec le projet.',
    Component,
  ],
  [
    'composition',
    'Les annonces du campus',
    'Composition',
    'Deux annonces réutilisent la même structure. children fournit le contenu et une prop facultative accueille le bouton de confirmation.',
    Component,
  ],
  [
    'routing',
    'Le catalogue des cours',
    'React Router',
    'Ouvrez une fiche de cours et observez l’URL. Les routes imbriquées et le paramètre de chemin permettent d’afficher la fiche associée à un identifiant.',
    Component,
  ],
  [
    'gestion-etat',
    'Le tableau de tâches',
    'Gestion d’état',
    'Ajoutez et cochez des tâches. Le contexte distribue l’état et dispatch, le reducer traite les actions, et le texte du formulaire reste un état local.',
    Component,
  ],
  [
    'bonnes-pratiques',
    'La mini-caisse',
    'Bonnes pratiques',
    'Un client achète deux clés USB à la papeterie du campus. Ajoutez deux fois le produit, vérifiez la quantité et le total de 9 000 FCFA, puis ouvrez l’aperçu d’impression. Le ticket calcule ses montants à partir du panier.',
    Component,
  ],
]

const sessions = [
  ['Démarrer avec React', 0, 4],
  ['Transmettre des données et réagir aux événements', 4, 7],
  ['Afficher et mettre à jour une interface', 7, 10],
  ['Construire un formulaire', 10, 11],
  ['Partager l’état et utiliser les effets', 11, 14],
  ['Mémoriser et accéder au DOM', 14, 17],
  ['Réutiliser et organiser l’état', 17, 20],
  ['Observer les rendus et charger des données', 20, 22],
  ['Composer les pages et organiser la navigation', 22, 25],
  ['Assembler une mini-caisse', 25, 26],
]

//  const lessons = [
//   [
//     'installation',
//     'Démarrer avec Vite',
//     'Installation',
//     'Lancez le projet React et repérez le rôle de Vite, de React et de Tailwind. Modifiez une phrase dans le code pour observer la mise à jour dans le navigateur.',
//     Component,
//   ],
// ]

//  name, title, concept, description, Demo


// {
//   titre: 'Démarrer avec React',
//   lessons: [
//     number: primaryKey < 10 ? '0' + primaryKey : primaryKey,
//         name: one[0], 
//         title: one[1], 
//         concept: one[2],
//         description: one[3],
//         Demo: one[4]
//   ]
// }


let primaryKey = 0;

export let lessonsObj = lessons.map((one) =>{
    primaryKey++
    let uniqueKey = primaryKey.toString().padStart(4, '0')
    let obj = {
        number: primaryKey < 10 ? '0' + primaryKey : primaryKey,
        name: one[0], 
        title: one[1], 
        concept: one[2],
        description: one[3],
        demo: one[4],
        slug: `${one[0]}-${uniqueKey}`
    }

    one = obj
    return one
})
 
export const sessionWithLesson = sessions.map((one, index) =>{
  index++
  let obj = {
    id: index,
    seance: one[0],
    lessons: lessonsObj.slice(one[1], one[2])
  }

  one = obj
  return one
})