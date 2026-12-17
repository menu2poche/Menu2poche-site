// Carte Food 716 transcrite depuis les photos de la carte (démo existante).
// Prix en centimes. Deux prix lus au mieux sur photo : Fresh Steak 9,00 €, barquette Frites 3,50/6,50 € — à confirmer avec le patron.
window.FOOD716 = {
 "sauces": [
  "Ketchup",
  "Mayonnaise",
  "Andalouse",
  "Algérienne",
  "Samouraï",
  "Biggy Burger",
  "Brazil",
  "Moutarde",
  "Sauce blanche",
  "Barbecue",
  "Curry",
  "Fromagère",
  "Harissa",
  "Poivre",
  "Cocktail",
  "Chili thaï"
 ],
 "categories": [
  {
   "id": "sandwichs",
   "label": "Sandwichs",
   "image": "/assets/food716/sandwich.jpg",
   "note": "Servis avec frites maison, salade, tomate, oignon. Pain maison ou pain galette. Menu +1,50 €.",
   "items": [
    {
     "id": "fresh-chicken",
     "name": "Fresh Chicken",
     "priceCents": 900,
     "ingredients": [
      "Poulet mariné ou tandoori",
      "Cheddar maturé",
      "Salade",
      "Tomate",
      "Oignon",
      "Frites maison"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "pain",
       "label": "Pain",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Pain maison",
         "deltaCents": 0
        },
        {
         "label": "Pain galette",
         "deltaCents": 0
        }
       ]
      },
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 150
        }
       ]
      }
     ],
     "image": "/assets/food716/items/fresh-chicken.jpg"
    },
    {
     "id": "fresh-steak",
     "name": "Fresh Steak",
     "priceCents": 900,
     "ingredients": [
      "2 steaks frais",
      "Œuf",
      "Cheddar maturé",
      "Salade",
      "Tomate",
      "Oignon",
      "Frites maison"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "pain",
       "label": "Pain",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Pain maison",
         "deltaCents": 0
        },
        {
         "label": "Pain galette",
         "deltaCents": 0
        }
       ]
      },
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 150
        }
       ]
      }
     ],
     "image": "/assets/food716/items/fresh-steak.jpg"
    },
    {
     "id": "escalope",
     "name": "Escalope",
     "priceCents": 850,
     "ingredients": [
      "Escalope de poulet",
      "Cheddar",
      "Salade",
      "Tomate",
      "Oignon",
      "Frites maison"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "pain",
       "label": "Pain",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Pain maison",
         "deltaCents": 0
        },
        {
         "label": "Pain galette",
         "deltaCents": 0
        }
       ]
      },
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 150
        }
       ]
      }
     ],
     "image": "/assets/food716/items/escalope.jpg"
    },
    {
     "id": "cheese-naan",
     "name": "Cheese Naan",
     "priceCents": 300,
     "priceNote": "seul",
     "desc": "Pain naan au fromage fondu (+2,00 € en supplément dans un sandwich)",
     "ingredients": [
      "Fromage fondu"
     ],
     "sauceRequired": false,
     "groups": [],
     "image": "/assets/food716/items/cheese-naan.jpg"
    },
    {
     "id": "le-golden",
     "name": "Le Golden",
     "priceCents": 950,
     "ingredients": [
      "Escalope de poulet",
      "Boursin",
      "Cheddar",
      "Salade",
      "Tomate",
      "Oignon",
      "Frites maison"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "pain",
       "label": "Pain",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Pain maison",
         "deltaCents": 0
        },
        {
         "label": "Pain galette",
         "deltaCents": 0
        }
       ]
      },
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 150
        }
       ]
      }
     ],
     "image": "/assets/food716/items/le-golden.jpg"
    },
    {
     "id": "le-kebab",
     "name": "Le Kebab",
     "priceCents": 950,
     "ingredients": [
      "Viande kebab",
      "Poulet",
      "Salade",
      "Tomate",
      "Oignon",
      "Frites maison"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "pain",
       "label": "Pain",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Pain maison",
         "deltaCents": 0
        },
        {
         "label": "Pain galette",
         "deltaCents": 0
        }
       ]
      },
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 150
        }
       ]
      }
     ],
     "image": "/assets/food716/items/le-kebab.jpg"
    },
    {
     "id": "avalanche",
     "name": "Avalanche",
     "priceCents": 1050,
     "ingredients": [
      "2 steaks frais",
      "Cordon bleu",
      "Cheddar",
      "Salade",
      "Tomate",
      "Oignon",
      "Frites maison"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "pain",
       "label": "Pain",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Pain maison",
         "deltaCents": 0
        },
        {
         "label": "Pain galette",
         "deltaCents": 0
        }
       ]
      },
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 150
        }
       ]
      }
     ],
     "image": "/assets/food716/items/avalanche.jpg"
    },
    {
     "id": "le-bacon",
     "name": "Le Bacon",
     "priceCents": 950,
     "ingredients": [
      "2 steaks frais",
      "Bacon",
      "Cheddar",
      "Salade",
      "Tomate",
      "Oignon",
      "Frites maison"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "pain",
       "label": "Pain",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Pain maison",
         "deltaCents": 0
        },
        {
         "label": "Pain galette",
         "deltaCents": 0
        }
       ]
      },
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 150
        }
       ]
      }
     ],
     "image": "/assets/food716/items/le-bacon.jpg"
    },
    {
     "id": "merguez",
     "name": "Merguez",
     "priceCents": 1000,
     "ingredients": [
      "Merguez",
      "Salade",
      "Tomate",
      "Oignon",
      "Frites maison"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "pain",
       "label": "Pain",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Pain maison",
         "deltaCents": 0
        },
        {
         "label": "Pain galette",
         "deltaCents": 0
        }
       ]
      },
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 150
        }
       ]
      }
     ],
     "image": "/assets/food716/items/merguez.jpg"
    },
    {
     "id": "sandwich-716",
     "name": "Le 716",
     "priceCents": 1000,
     "ingredients": [
      "2 steaks frais",
      "Cheddar",
      "Œuf",
      "Bacon de dinde",
      "Salade",
      "Tomate",
      "Oignon",
      "Frites maison"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "pain",
       "label": "Pain",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Pain maison",
         "deltaCents": 0
        },
        {
         "label": "Pain galette",
         "deltaCents": 0
        }
       ]
      },
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 150
        }
       ]
      }
     ],
     "badge": "Signature",
     "image": "/assets/food716/items/sandwich-716.jpg"
    },
    {
     "id": "baguette-farcie",
     "name": "Baguette Farcie",
     "priceCents": 1000,
     "ingredients": [
      "Salade",
      "Tomate",
      "Oignon",
      "Frites maison"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "viandes-1",
       "label": "Viande au choix",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Kebab",
         "deltaCents": 0
        },
        {
         "label": "Steak",
         "deltaCents": 0
        },
        {
         "label": "Curry",
         "deltaCents": 0
        },
        {
         "label": "Merguez",
         "deltaCents": 0
        },
        {
         "label": "Tandoori",
         "deltaCents": 0
        },
        {
         "label": "Escalope",
         "deltaCents": 0
        },
        {
         "label": "Cordon bleu",
         "deltaCents": 0
        }
       ]
      },
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 150
        }
       ]
      }
     ],
     "image": "/assets/food716/items/baguette-farcie.jpg"
    },
    {
     "id": "makloub",
     "name": "Makloub",
     "priceCents": 1000,
     "ingredients": [
      "Salade",
      "Tomate",
      "Oignon",
      "Frites maison"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "viandes-1",
       "label": "Viande au choix",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Kebab",
         "deltaCents": 0
        },
        {
         "label": "Steak",
         "deltaCents": 0
        },
        {
         "label": "Curry",
         "deltaCents": 0
        },
        {
         "label": "Merguez",
         "deltaCents": 0
        },
        {
         "label": "Tandoori",
         "deltaCents": 0
        },
        {
         "label": "Escalope",
         "deltaCents": 0
        },
        {
         "label": "Cordon bleu",
         "deltaCents": 0
        }
       ]
      },
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 150
        }
       ]
      }
     ],
     "desc": "Spécialité tunisienne",
     "image": "/assets/food716/items/makloub.jpg"
    }
   ]
  },
  {
   "id": "burgers",
   "label": "Burgers",
   "image": "/assets/food716/burger.jpg",
   "note": "Servis avec frites maison, salade, tomate, oignon. Menu +2,00 €.",
   "items": [
    {
     "id": "the-smash",
     "name": "The Smash",
     "priceCents": 700,
     "ingredients": [
      "2 steaks frais",
      "Cheddar",
      "Oignon rouge",
      "Salade",
      "Tomate",
      "Oignon",
      "Frites maison"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 200
        }
       ]
      }
     ],
     "image": "/assets/food716/items/the-smash.jpg"
    },
    {
     "id": "le-crispy",
     "name": "Le Crispy",
     "priceCents": 700,
     "ingredients": [
      "Poulet pané",
      "Cheddar",
      "Oignon rouge",
      "Salade",
      "Tomate",
      "Oignon",
      "Frites maison"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 200
        }
       ]
      }
     ],
     "image": "/assets/food716/items/le-crispy.jpg"
    },
    {
     "id": "burger-716",
     "name": "Le 716",
     "priceCents": 950,
     "ingredients": [
      "3 steaks frais 60 g",
      "Œuf",
      "Cheddar",
      "Salade",
      "Tomate",
      "Oignon",
      "Frites maison"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 200
        }
       ]
      }
     ],
     "badge": "Signature",
     "image": "/assets/food716/items/burger-716.jpg"
    },
    {
     "id": "royal",
     "name": "Royal",
     "priceCents": 1050,
     "ingredients": [
      "2 steaks frais 60 g",
      "Escalope panée",
      "Œuf",
      "Aubergines",
      "Cheddar",
      "Salade",
      "Tomate",
      "Oignon",
      "Frites maison"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 200
        }
       ]
      }
     ],
     "image": "/assets/food716/items/royal.jpg"
    },
    {
     "id": "burger-truc",
     "name": "Burger Truc",
     "priceCents": 950,
     "ingredients": [
      "2 steaks frais",
      "Œuf",
      "Galette",
      "Cheddar",
      "Salade",
      "Tomate",
      "Oignon",
      "Frites maison"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 200
        }
       ]
      }
     ],
     "image": "/assets/food716/items/burger-truc.jpg"
    },
    {
     "id": "le-chevre",
     "name": "Le Chèvre",
     "priceCents": 900,
     "ingredients": [
      "2 steaks frais 60 g",
      "Fromage de chèvre",
      "Miel",
      "Cheddar",
      "Salade",
      "Tomate",
      "Oignon",
      "Frites maison"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 200
        }
       ]
      }
     ],
     "image": "/assets/food716/items/le-chevre.jpg"
    },
    {
     "id": "big-mac",
     "name": "Big Mac",
     "priceCents": 890,
     "ingredients": [
      "2 steaks frais",
      "Raclette",
      "Bacon",
      "Œuf",
      "Salade",
      "Tomate",
      "Oignon",
      "Frites maison"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 200
        }
       ]
      }
     ],
     "image": "/assets/food716/items/big-mac.jpg"
    },
    {
     "id": "buffalo",
     "name": "Buffalo",
     "priceCents": 1100,
     "ingredients": [
      "3 steaks",
      "Oignons caramélisés",
      "Philadelphia",
      "Cheddar",
      "Œuf",
      "Salade",
      "Tomate",
      "Oignon",
      "Frites maison"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 200
        }
       ]
      }
     ],
     "image": "/assets/food716/items/buffalo.jpg"
    }
   ]
  },
  {
   "id": "paninis",
   "label": "Paninis",
   "image": "/assets/food716/panini.jpg",
   "note": "Seul 7,00 €, en menu 9,50 €. Viande au choix.",
   "items": [
    {
     "id": "panini-kebab",
     "name": "Panini Kebab",
     "priceCents": 700,
     "ingredients": [
      "Kebab",
      "Fromage"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 250
        }
       ]
      }
     ],
     "image": "/assets/food716/items/panini-kebab.jpg"
    },
    {
     "id": "panini-jambon",
     "name": "Panini Jambon",
     "priceCents": 700,
     "ingredients": [
      "Jambon",
      "Fromage"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 250
        }
       ]
      }
     ],
     "image": "/assets/food716/items/panini-jambon.jpg"
    },
    {
     "id": "panini-poulet",
     "name": "Panini Poulet",
     "priceCents": 700,
     "ingredients": [
      "Poulet",
      "Fromage"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 250
        }
       ]
      }
     ],
     "image": "/assets/food716/items/panini-poulet.jpg"
    },
    {
     "id": "panini-viande-hach-e",
     "name": "Panini Viande hachée",
     "priceCents": 700,
     "ingredients": [
      "Viande hachée",
      "Fromage"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 250
        }
       ]
      }
     ],
     "image": "/assets/food716/items/panini-viande-hach-e.jpg"
    },
    {
     "id": "panini-4-fromages",
     "name": "Panini 4 fromages",
     "priceCents": 700,
     "ingredients": [
      "4 fromages",
      "Fromage"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 250
        }
       ]
      }
     ],
     "image": "/assets/food716/items/panini-4-fromages.jpg"
    },
    {
     "id": "panini-merguez",
     "name": "Panini Merguez",
     "priceCents": 700,
     "ingredients": [
      "Merguez",
      "Fromage"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 250
        }
       ]
      }
     ],
     "image": "/assets/food716/items/panini-merguez.jpg"
    }
   ]
  },
  {
   "id": "tacos",
   "label": "Tacos & Bowls",
   "image": "/assets/food716/tacos.jpg",
   "note": "Sauce fromagère maison. Viande au choix : kebab, steak, cordon bleu, tenders, chicken, tandoori, escalope, merguez, nuggets.",
   "items": [
    {
     "id": "tacos-1",
     "name": "Tacos / Bowl 1 viande",
     "priceCents": 900,
     "desc": "Sauce fromagère maison, frites, viande au choix",
     "ingredients": [
      "Sauce fromagère maison",
      "Frites"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "viandes-1",
       "label": "Votre viande",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Kebab",
         "deltaCents": 0
        },
        {
         "label": "Steak",
         "deltaCents": 0
        },
        {
         "label": "Cordon bleu",
         "deltaCents": 0
        },
        {
         "label": "Tenders",
         "deltaCents": 0
        },
        {
         "label": "Chicken",
         "deltaCents": 0
        },
        {
         "label": "Tandoori",
         "deltaCents": 0
        },
        {
         "label": "Escalope",
         "deltaCents": 0
        },
        {
         "label": "Merguez",
         "deltaCents": 0
        },
        {
         "label": "Nuggets",
         "deltaCents": 0
        }
       ]
      }
     ],
     "image": "/assets/food716/items/tacos-1.jpg"
    },
    {
     "id": "tacos-2",
     "name": "Tacos / Bowl 2 viandes",
     "priceCents": 1000,
     "desc": "Sauce fromagère maison, frites, viande au choix",
     "ingredients": [
      "Sauce fromagère maison",
      "Frites"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "viandes-2",
       "label": "Vos 2 viandes",
       "required": true,
       "min": 2,
       "max": 2,
       "choices": [
        {
         "label": "Kebab",
         "deltaCents": 0
        },
        {
         "label": "Steak",
         "deltaCents": 0
        },
        {
         "label": "Cordon bleu",
         "deltaCents": 0
        },
        {
         "label": "Tenders",
         "deltaCents": 0
        },
        {
         "label": "Chicken",
         "deltaCents": 0
        },
        {
         "label": "Tandoori",
         "deltaCents": 0
        },
        {
         "label": "Escalope",
         "deltaCents": 0
        },
        {
         "label": "Merguez",
         "deltaCents": 0
        },
        {
         "label": "Nuggets",
         "deltaCents": 0
        }
       ]
      }
     ],
     "image": "/assets/food716/items/tacos-2.jpg"
    },
    {
     "id": "tacos-3",
     "name": "Tacos / Bowl 3 viandes",
     "priceCents": 1100,
     "desc": "Sauce fromagère maison, frites, viande au choix",
     "ingredients": [
      "Sauce fromagère maison",
      "Frites"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "viandes-3",
       "label": "Vos 3 viandes",
       "required": true,
       "min": 3,
       "max": 3,
       "choices": [
        {
         "label": "Kebab",
         "deltaCents": 0
        },
        {
         "label": "Steak",
         "deltaCents": 0
        },
        {
         "label": "Cordon bleu",
         "deltaCents": 0
        },
        {
         "label": "Tenders",
         "deltaCents": 0
        },
        {
         "label": "Chicken",
         "deltaCents": 0
        },
        {
         "label": "Tandoori",
         "deltaCents": 0
        },
        {
         "label": "Escalope",
         "deltaCents": 0
        },
        {
         "label": "Merguez",
         "deltaCents": 0
        },
        {
         "label": "Nuggets",
         "deltaCents": 0
        }
       ]
      }
     ],
     "image": "/assets/food716/items/tacos-3.jpg"
    },
    {
     "id": "tacos-tunisien-1",
     "name": "Tacos Tunisien 1 viande",
     "priceCents": 900,
     "desc": "Base salade mechouia, viande au choix",
     "ingredients": [
      "Salade mechouia",
      "Frites"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "viandes-1",
       "label": "Votre viande",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Kebab",
         "deltaCents": 0
        },
        {
         "label": "Steak",
         "deltaCents": 0
        },
        {
         "label": "Cordon bleu",
         "deltaCents": 0
        },
        {
         "label": "Tenders",
         "deltaCents": 0
        },
        {
         "label": "Chicken",
         "deltaCents": 0
        },
        {
         "label": "Tandoori",
         "deltaCents": 0
        },
        {
         "label": "Escalope",
         "deltaCents": 0
        },
        {
         "label": "Merguez",
         "deltaCents": 0
        },
        {
         "label": "Nuggets",
         "deltaCents": 0
        }
       ]
      }
     ],
     "image": "/assets/food716/items/tacos-tunisien-1.jpg"
    },
    {
     "id": "tacos-tunisien-2",
     "name": "Tacos Tunisien 2 viandes",
     "priceCents": 1000,
     "desc": "Base salade mechouia, viande au choix",
     "ingredients": [
      "Salade mechouia",
      "Frites"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "viandes-2",
       "label": "Vos 2 viandes",
       "required": true,
       "min": 2,
       "max": 2,
       "choices": [
        {
         "label": "Kebab",
         "deltaCents": 0
        },
        {
         "label": "Steak",
         "deltaCents": 0
        },
        {
         "label": "Cordon bleu",
         "deltaCents": 0
        },
        {
         "label": "Tenders",
         "deltaCents": 0
        },
        {
         "label": "Chicken",
         "deltaCents": 0
        },
        {
         "label": "Tandoori",
         "deltaCents": 0
        },
        {
         "label": "Escalope",
         "deltaCents": 0
        },
        {
         "label": "Merguez",
         "deltaCents": 0
        },
        {
         "label": "Nuggets",
         "deltaCents": 0
        }
       ]
      }
     ],
     "image": "/assets/food716/items/tacos-tunisien-2.jpg"
    },
    {
     "id": "tacos-tunisien-3",
     "name": "Tacos Tunisien 3 viandes",
     "priceCents": 1100,
     "desc": "Base salade mechouia, viande au choix",
     "ingredients": [
      "Salade mechouia",
      "Frites"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "viandes-3",
       "label": "Vos 3 viandes",
       "required": true,
       "min": 3,
       "max": 3,
       "choices": [
        {
         "label": "Kebab",
         "deltaCents": 0
        },
        {
         "label": "Steak",
         "deltaCents": 0
        },
        {
         "label": "Cordon bleu",
         "deltaCents": 0
        },
        {
         "label": "Tenders",
         "deltaCents": 0
        },
        {
         "label": "Chicken",
         "deltaCents": 0
        },
        {
         "label": "Tandoori",
         "deltaCents": 0
        },
        {
         "label": "Escalope",
         "deltaCents": 0
        },
        {
         "label": "Merguez",
         "deltaCents": 0
        },
        {
         "label": "Nuggets",
         "deltaCents": 0
        }
       ]
      }
     ],
     "image": "/assets/food716/items/tacos-tunisien-3.jpg"
    }
   ]
  },
  {
   "id": "pizzas",
   "label": "Pizzas",
   "image": "/assets/food716/pizza.jpg",
   "note": "Senior 31 cm 9,90 € · Mega 40 cm 14,90 €. Retirez les ingrédients que vous ne voulez pas.",
   "items": [
    {
     "id": "pizza-margherita",
     "name": "Margherita",
     "priceCents": 990,
     "priceNote": "Senior 31 cm",
     "desc": "Base sauce tomate",
     "ingredients": [
      "Fromage",
      "Mozzarella"
     ],
     "sauceRequired": false,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Senior 31 cm",
         "deltaCents": 0
        },
        {
         "label": "Mega 40 cm",
         "deltaCents": 500
        }
       ]
      }
     ],
     "image": "/assets/food716/items/pizza-margherita.jpg"
    },
    {
     "id": "pizza-reine",
     "name": "Reine",
     "priceCents": 990,
     "priceNote": "Senior 31 cm",
     "desc": "Base sauce tomate",
     "ingredients": [
      "Fromage",
      "Mozzarella",
      "Champignons",
      "Jambon",
      "Olives"
     ],
     "sauceRequired": false,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Senior 31 cm",
         "deltaCents": 0
        },
        {
         "label": "Mega 40 cm",
         "deltaCents": 500
        }
       ]
      }
     ],
     "image": "/assets/food716/items/pizza-reine.jpg"
    },
    {
     "id": "pizza-neptune",
     "name": "Neptune",
     "priceCents": 990,
     "priceNote": "Senior 31 cm",
     "desc": "Base sauce tomate",
     "ingredients": [
      "Fromage",
      "Mozzarella",
      "Thon",
      "Olives",
      "Champignons",
      "Oignons rouges"
     ],
     "sauceRequired": false,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Senior 31 cm",
         "deltaCents": 0
        },
        {
         "label": "Mega 40 cm",
         "deltaCents": 500
        }
       ]
      }
     ],
     "image": "/assets/food716/items/pizza-neptune.jpg"
    },
    {
     "id": "pizza-campione",
     "name": "Campione",
     "priceCents": 990,
     "priceNote": "Senior 31 cm",
     "desc": "Base sauce tomate",
     "ingredients": [
      "Fromage",
      "Mozzarella",
      "Viande hachée",
      "Champignons",
      "Œuf"
     ],
     "sauceRequired": false,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Senior 31 cm",
         "deltaCents": 0
        },
        {
         "label": "Mega 40 cm",
         "deltaCents": 500
        }
       ]
      }
     ],
     "image": "/assets/food716/items/pizza-campione.jpg"
    },
    {
     "id": "pizza-vegetarienne",
     "name": "Végétarienne",
     "priceCents": 990,
     "priceNote": "Senior 31 cm",
     "desc": "Base sauce tomate",
     "ingredients": [
      "Mozzarella",
      "Champignons",
      "Oignons",
      "Tomates fraîches",
      "Poivrons",
      "Olives"
     ],
     "sauceRequired": false,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Senior 31 cm",
         "deltaCents": 0
        },
        {
         "label": "Mega 40 cm",
         "deltaCents": 500
        }
       ]
      }
     ],
     "image": "/assets/food716/items/pizza-vegetarienne.jpg"
    },
    {
     "id": "pizza-orientale",
     "name": "Orientale",
     "priceCents": 990,
     "priceNote": "Senior 31 cm",
     "desc": "Base sauce tomate",
     "ingredients": [
      "Fromage",
      "Mozzarella",
      "Merguez",
      "Œuf",
      "Poivrons"
     ],
     "sauceRequired": false,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Senior 31 cm",
         "deltaCents": 0
        },
        {
         "label": "Mega 40 cm",
         "deltaCents": 500
        }
       ]
      }
     ],
     "image": "/assets/food716/items/pizza-orientale.jpg"
    },
    {
     "id": "pizza-kebab",
     "name": "Kebab",
     "priceCents": 990,
     "priceNote": "Senior 31 cm",
     "desc": "Base sauce tomate",
     "ingredients": [
      "Fromage",
      "Mozzarella",
      "Crème fraîche",
      "Viande kebab"
     ],
     "sauceRequired": false,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Senior 31 cm",
         "deltaCents": 0
        },
        {
         "label": "Mega 40 cm",
         "deltaCents": 500
        }
       ]
      }
     ],
     "image": "/assets/food716/items/pizza-kebab.jpg"
    },
    {
     "id": "pizza-extravagante",
     "name": "Extravagante",
     "priceCents": 990,
     "priceNote": "Senior 31 cm",
     "desc": "Base sauce tomate",
     "ingredients": [
      "Jambon",
      "Merguez",
      "Viande hachée"
     ],
     "sauceRequired": false,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Senior 31 cm",
         "deltaCents": 0
        },
        {
         "label": "Mega 40 cm",
         "deltaCents": 500
        }
       ]
      }
     ],
     "image": "/assets/food716/items/pizza-extravagante.jpg"
    },
    {
     "id": "pizza-braise",
     "name": "La Braise",
     "priceCents": 990,
     "priceNote": "Senior 31 cm",
     "desc": "Base sauce tomate",
     "ingredients": [
      "Poulet",
      "Oignons",
      "Poivrons"
     ],
     "sauceRequired": false,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Senior 31 cm",
         "deltaCents": 0
        },
        {
         "label": "Mega 40 cm",
         "deltaCents": 500
        }
       ]
      }
     ],
     "image": "/assets/food716/items/pizza-braise.jpg"
    },
    {
     "id": "pizza-raclette",
     "name": "Raclette",
     "priceCents": 990,
     "priceNote": "Senior 31 cm",
     "desc": "Base crème fraîche",
     "ingredients": [
      "Fromage raclette",
      "Poulet",
      "Pomme de terre"
     ],
     "sauceRequired": false,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Senior 31 cm",
         "deltaCents": 0
        },
        {
         "label": "Mega 40 cm",
         "deltaCents": 500
        }
       ]
      }
     ],
     "image": "/assets/food716/items/pizza-raclette.jpg"
    },
    {
     "id": "pizza-norvegienne",
     "name": "Norvégienne",
     "priceCents": 990,
     "priceNote": "Senior 31 cm",
     "desc": "Base crème fraîche",
     "ingredients": [
      "Fromage",
      "Mozzarella",
      "Saumon fumé",
      "Citron"
     ],
     "sauceRequired": false,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Senior 31 cm",
         "deltaCents": 0
        },
        {
         "label": "Mega 40 cm",
         "deltaCents": 500
        }
       ]
      }
     ],
     "image": "/assets/food716/items/pizza-norvegienne.jpg"
    },
    {
     "id": "pizza-chevre-miel",
     "name": "Chèvre Miel",
     "priceCents": 990,
     "priceNote": "Senior 31 cm",
     "desc": "Base crème fraîche",
     "ingredients": [
      "Fromage",
      "Mozzarella",
      "Chèvre",
      "Miel"
     ],
     "sauceRequired": false,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Senior 31 cm",
         "deltaCents": 0
        },
        {
         "label": "Mega 40 cm",
         "deltaCents": 500
        }
       ]
      }
     ],
     "image": "/assets/food716/items/pizza-chevre-miel.jpg"
    },
    {
     "id": "pizza-tartiflette",
     "name": "Tartiflette",
     "priceCents": 990,
     "priceNote": "Senior 31 cm",
     "desc": "Base crème fraîche",
     "ingredients": [
      "Fromage",
      "Mozzarella",
      "Lardons",
      "Pomme de terre",
      "Oignons rouges"
     ],
     "sauceRequired": false,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Senior 31 cm",
         "deltaCents": 0
        },
        {
         "label": "Mega 40 cm",
         "deltaCents": 500
        }
       ]
      }
     ],
     "image": "/assets/food716/items/pizza-tartiflette.jpg"
    },
    {
     "id": "pizza-boisse",
     "name": "Boisse",
     "priceCents": 990,
     "priceNote": "Senior 31 cm",
     "desc": "Base crème fraîche",
     "ingredients": [
      "Fromage",
      "Mozzarella",
      "Poulet",
      "Pomme de terre",
      "Sauce gruyère"
     ],
     "sauceRequired": false,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Senior 31 cm",
         "deltaCents": 0
        },
        {
         "label": "Mega 40 cm",
         "deltaCents": 500
        }
       ]
      }
     ],
     "image": "/assets/food716/items/pizza-boisse.jpg"
    },
    {
     "id": "pizza-chicago",
     "name": "Chicago",
     "priceCents": 990,
     "priceNote": "Senior 31 cm",
     "desc": "Base crème fraîche",
     "ingredients": [
      "Fromage",
      "Mozzarella",
      "Viande hachée",
      "Œuf",
      "Cheddar",
      "Bacon"
     ],
     "sauceRequired": false,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Senior 31 cm",
         "deltaCents": 0
        },
        {
         "label": "Mega 40 cm",
         "deltaCents": 500
        }
       ]
      }
     ],
     "image": "/assets/food716/items/pizza-chicago.jpg"
    },
    {
     "id": "pizza-calabraise",
     "name": "Calabraise",
     "priceCents": 990,
     "priceNote": "Senior 31 cm",
     "desc": "Base crème fraîche",
     "ingredients": [
      "Viande hachée",
      "Chorizo",
      "Raclette",
      "Pomme de terre"
     ],
     "sauceRequired": false,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Senior 31 cm",
         "deltaCents": 0
        },
        {
         "label": "Mega 40 cm",
         "deltaCents": 500
        }
       ]
      }
     ],
     "image": "/assets/food716/items/pizza-calabraise.jpg"
    },
    {
     "id": "pizza-tunisienne",
     "name": "Tunisienne",
     "priceCents": 990,
     "priceNote": "Senior 31 cm",
     "desc": "Base sauce chili thaï",
     "ingredients": [
      "Poulet tandoori",
      "Poivrons",
      "Oignons rouges",
      "Fromage",
      "Mozzarella",
      "Piment fort"
     ],
     "sauceRequired": false,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Senior 31 cm",
         "deltaCents": 0
        },
        {
         "label": "Mega 40 cm",
         "deltaCents": 500
        }
       ]
      }
     ],
     "image": "/assets/food716/items/pizza-tunisienne.jpg"
    },
    {
     "id": "pizza-indienne",
     "name": "Indienne",
     "priceCents": 990,
     "priceNote": "Senior 31 cm",
     "desc": "Base sauce curry",
     "ingredients": [
      "Fromage",
      "Mozzarella",
      "Poulet",
      "Crème fraîche",
      "Oignons rouges",
      "Poivrons"
     ],
     "sauceRequired": false,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Senior 31 cm",
         "deltaCents": 0
        },
        {
         "label": "Mega 40 cm",
         "deltaCents": 500
        }
       ]
      }
     ],
     "image": "/assets/food716/items/pizza-indienne.jpg"
    },
    {
     "id": "pizza-bbq",
     "name": "BBQ",
     "priceCents": 990,
     "priceNote": "Senior 31 cm",
     "desc": "Base sauce barbecue",
     "ingredients": [
      "Fromage",
      "Mozzarella",
      "Viande hachée",
      "Merguez"
     ],
     "sauceRequired": false,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Senior 31 cm",
         "deltaCents": 0
        },
        {
         "label": "Mega 40 cm",
         "deltaCents": 500
        }
       ]
      }
     ],
     "image": "/assets/food716/items/pizza-bbq.jpg"
    },
    {
     "id": "pizza-boursin",
     "name": "Boursin",
     "priceCents": 990,
     "priceNote": "Senior 31 cm",
     "desc": "Base crème fraîche",
     "ingredients": [
      "Viande hachée",
      "Pomme de terre",
      "Boursin"
     ],
     "sauceRequired": false,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Senior 31 cm",
         "deltaCents": 0
        },
        {
         "label": "Mega 40 cm",
         "deltaCents": 500
        }
       ]
      }
     ],
     "image": "/assets/food716/items/pizza-boursin.jpg"
    }
   ]
  },
  {
   "id": "assiettes",
   "label": "Assiettes & Gratins",
   "image": "/assets/food716/assiette.jpg",
   "note": "Viande au choix : kebab, steak, curry, merguez, tandoori, escalope, cordon bleu.",
   "items": [
    {
     "id": "assiette-1",
     "name": "Assiette 1 viande",
     "priceCents": 1100,
     "ingredients": [
      "Frites maison",
      "Salade",
      "Tomate",
      "Oignon"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "viandes-1",
       "label": "Votre viande",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Kebab",
         "deltaCents": 0
        },
        {
         "label": "Steak",
         "deltaCents": 0
        },
        {
         "label": "Curry",
         "deltaCents": 0
        },
        {
         "label": "Merguez",
         "deltaCents": 0
        },
        {
         "label": "Tandoori",
         "deltaCents": 0
        },
        {
         "label": "Escalope",
         "deltaCents": 0
        },
        {
         "label": "Cordon bleu",
         "deltaCents": 0
        }
       ]
      }
     ],
     "image": "/assets/food716/items/assiette-1.jpg"
    },
    {
     "id": "assiette-2",
     "name": "Assiette 2 viandes",
     "priceCents": 1200,
     "ingredients": [
      "Frites maison",
      "Salade",
      "Tomate",
      "Oignon"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "viandes-2",
       "label": "Vos 2 viandes",
       "required": true,
       "min": 2,
       "max": 2,
       "choices": [
        {
         "label": "Kebab",
         "deltaCents": 0
        },
        {
         "label": "Steak",
         "deltaCents": 0
        },
        {
         "label": "Curry",
         "deltaCents": 0
        },
        {
         "label": "Merguez",
         "deltaCents": 0
        },
        {
         "label": "Tandoori",
         "deltaCents": 0
        },
        {
         "label": "Escalope",
         "deltaCents": 0
        },
        {
         "label": "Cordon bleu",
         "deltaCents": 0
        }
       ]
      }
     ],
     "image": "/assets/food716/items/assiette-2.jpg"
    },
    {
     "id": "assiette-3",
     "name": "Assiette 3 viandes",
     "priceCents": 1400,
     "ingredients": [
      "Frites maison",
      "Salade",
      "Tomate",
      "Oignon"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "viandes-3",
       "label": "Vos 3 viandes",
       "required": true,
       "min": 3,
       "max": 3,
       "choices": [
        {
         "label": "Kebab",
         "deltaCents": 0
        },
        {
         "label": "Steak",
         "deltaCents": 0
        },
        {
         "label": "Curry",
         "deltaCents": 0
        },
        {
         "label": "Merguez",
         "deltaCents": 0
        },
        {
         "label": "Tandoori",
         "deltaCents": 0
        },
        {
         "label": "Escalope",
         "deltaCents": 0
        },
        {
         "label": "Cordon bleu",
         "deltaCents": 0
        }
       ]
      }
     ],
     "image": "/assets/food716/items/assiette-3.jpg"
    },
    {
     "id": "gratin",
     "name": "Gratin",
     "priceCents": 950,
     "desc": "Base pomme de terre et crème fraîche, viande au choix",
     "ingredients": [
      "Pomme de terre",
      "Crème fraîche",
      "Fromage gratiné"
     ],
     "sauceRequired": false,
     "groups": [
      {
       "id": "viandes-1",
       "label": "Viande au choix",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Poulet",
         "deltaCents": 0
        },
        {
         "label": "Kebab",
         "deltaCents": 0
        },
        {
         "label": "4 fromages",
         "deltaCents": 0
        },
        {
         "label": "Viande hachée",
         "deltaCents": 0
        }
       ]
      }
     ],
     "image": "/assets/food716/items/gratin.jpg"
    },
    {
     "id": "roulee",
     "name": "Roulée pâte à pizza",
     "priceCents": 850,
     "priceNote": "seule",
     "desc": "1 viande au choix, en menu 10,90 €",
     "ingredients": [
      "Fromage",
      "Salade",
      "Tomate",
      "Oignon"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "viandes-1",
       "label": "Viande au choix",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Kebab",
         "deltaCents": 0
        },
        {
         "label": "Steak",
         "deltaCents": 0
        },
        {
         "label": "Curry",
         "deltaCents": 0
        },
        {
         "label": "Merguez",
         "deltaCents": 0
        },
        {
         "label": "Tandoori",
         "deltaCents": 0
        },
        {
         "label": "Escalope",
         "deltaCents": 0
        },
        {
         "label": "Cordon bleu",
         "deltaCents": 0
        }
       ]
      },
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seule",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 240
        }
       ]
      }
     ],
     "image": "/assets/food716/items/roulee.jpg"
    },
    {
     "id": "riz-crousty",
     "name": "Riz Crousty",
     "priceCents": 900,
     "desc": "Riz, tenders, sauce blanche",
     "ingredients": [
      "Riz",
      "Tenders",
      "Sauce blanche"
     ],
     "sauceRequired": false,
     "groups": [],
     "badge": "Nouveau",
     "image": "/assets/food716/items/riz-crousty.jpg"
    }
   ]
  },
  {
   "id": "pates-salades",
   "label": "Pâtes & Salades",
   "image": "/assets/food716/pasta.jpg",
   "items": [
    {
     "id": "pates-carbonara",
     "name": "Pâtes Carbonara",
     "priceCents": 900,
     "ingredients": [
      "Crème fraîche",
      "Lardons fumés",
      "Parmesan"
     ],
     "sauceRequired": false,
     "groups": [],
     "image": "/assets/food716/items/pates-carbonara.jpg"
    },
    {
     "id": "pates-forestier",
     "name": "Pâtes Forestier",
     "priceCents": 900,
     "ingredients": [
      "Crème fraîche",
      "Poulet mariné",
      "Champignons",
      "Parmesan"
     ],
     "sauceRequired": false,
     "groups": [],
     "image": "/assets/food716/items/pates-forestier.jpg"
    },
    {
     "id": "pates-salimon",
     "name": "Pâtes Salimon",
     "priceCents": 900,
     "ingredients": [
      "Saumon fumé",
      "Crème fraîche",
      "Parmesan"
     ],
     "sauceRequired": false,
     "groups": [],
     "image": "/assets/food716/items/pates-salimon.jpg"
    },
    {
     "id": "pates-3-fromages",
     "name": "Pâtes 3 Fromages",
     "priceCents": 900,
     "ingredients": [
      "Crème fraîche",
      "Gorgonzola",
      "Raclette",
      "Chèvre",
      "Parmesan"
     ],
     "sauceRequired": false,
     "groups": [],
     "image": "/assets/food716/items/pates-3-fromages.jpg"
    },
    {
     "id": "salade-mix",
     "name": "Salade Mix",
     "priceCents": 900,
     "ingredients": [
      "Salade verte",
      "Tomate",
      "Olives",
      "Sauce vinaigrette"
     ],
     "sauceRequired": false,
     "groups": [],
     "image": "/assets/food716/items/salade-mix.jpg"
    },
    {
     "id": "salade-716",
     "name": "Salade 716",
     "priceCents": 1090,
     "ingredients": [
      "Salade",
      "Tomate",
      "Oignons rouges",
      "Poulet mariné",
      "Croquettes de pain au Philadelphia",
      "Olives",
      "Concombre",
      "Sauce vinaigrette"
     ],
     "sauceRequired": false,
     "groups": [],
     "badge": "Signature",
     "image": "/assets/food716/items/salade-716.jpg"
    },
    {
     "id": "salade-norvegienne",
     "name": "Salade Norvégienne",
     "priceCents": 900,
     "ingredients": [
      "Salade verte",
      "Saumon fumé",
      "Citron"
     ],
     "sauceRequired": false,
     "groups": [],
     "image": "/assets/food716/items/salade-norvegienne.jpg"
    }
   ]
  },
  {
   "id": "tex-mex",
   "label": "Tex-Mex & Barquettes",
   "image": "/assets/food716/texmex.jpg",
   "note": "Tex-Mex : seul 8,00 €, en menu 10,00 €.",
   "items": [
    {
     "id": "nuggets-8",
     "name": "8 Nuggets",
     "priceCents": 800,
     "ingredients": [],
     "sauceRequired": true,
     "groups": [
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 200
        }
       ]
      }
     ],
     "image": "/assets/food716/items/nuggets-8.jpg"
    },
    {
     "id": "tenders-6",
     "name": "6 Tenders",
     "priceCents": 800,
     "ingredients": [],
     "sauceRequired": true,
     "groups": [
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 200
        }
       ]
      }
     ],
     "image": "/assets/food716/items/tenders-6.jpg"
    },
    {
     "id": "wings-6",
     "name": "6 Wings",
     "priceCents": 800,
     "ingredients": [],
     "sauceRequired": true,
     "groups": [
      {
       "id": "menu",
       "label": "Formule",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Seul",
         "deltaCents": 0
        },
        {
         "label": "En menu (+ frites & boisson)",
         "deltaCents": 200
        }
       ]
      }
     ],
     "image": "/assets/food716/items/wings-6.jpg"
    },
    {
     "id": "barquette-frites",
     "name": "Barquette de Frites",
     "priceCents": 350,
     "priceNote": "petite",
     "ingredients": [],
     "sauceRequired": true,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Petite",
         "deltaCents": 0
        },
        {
         "label": "Grande",
         "deltaCents": 300
        }
       ]
      }
     ],
     "image": "/assets/food716/items/barquette-frites.jpg"
    },
    {
     "id": "barquette-cheddar",
     "name": "Frites Cheddar",
     "priceCents": 550,
     "priceNote": "petite",
     "ingredients": [
      "Cheddar fondu"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Petite",
         "deltaCents": 0
        },
        {
         "label": "Grande",
         "deltaCents": 100
        }
       ]
      }
     ],
     "image": "/assets/food716/items/barquette-cheddar.jpg"
    },
    {
     "id": "barquette-cheddar-bacon",
     "name": "Frites Cheddar Bacon",
     "priceCents": 600,
     "priceNote": "petite",
     "ingredients": [
      "Cheddar fondu",
      "Bacon"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "taille",
       "label": "Taille",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Petite",
         "deltaCents": 0
        },
        {
         "label": "Grande",
         "deltaCents": 100
        }
       ]
      }
     ],
     "image": "/assets/food716/items/barquette-cheddar-bacon.jpg"
    }
   ]
  },
  {
   "id": "banbino",
   "label": "Menu Banbino",
   "image": "/assets/food716/fries.jpg",
   "items": [
    {
     "id": "menu-banbino",
     "name": "Menu Banbino",
     "priceCents": 600,
     "desc": "1 cheese ou 4 nuggets + frites + Capri-Sun",
     "ingredients": [
      "Frites",
      "Capri-Sun"
     ],
     "sauceRequired": true,
     "groups": [
      {
       "id": "plat",
       "label": "Le plat",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "1 Cheese",
         "deltaCents": 0
        },
        {
         "label": "4 Nuggets",
         "deltaCents": 0
        }
       ]
      }
     ],
     "image": "/assets/food716/items/menu-banbino.jpg"
    }
   ]
  },
  {
   "id": "desserts-boissons",
   "label": "Desserts & Boissons",
   "image": "/assets/food716/milkshake.jpg",
   "items": [
    {
     "id": "milkshake",
     "name": "Milkshake",
     "priceCents": 700,
     "desc": "Base au choix, supplément +1,50 €",
     "ingredients": [
      "Chantilly"
     ],
     "sauceRequired": false,
     "groups": [
      {
       "id": "base",
       "label": "Base",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Chocolat",
         "deltaCents": 0
        },
        {
         "label": "Fraise",
         "deltaCents": 0
        },
        {
         "label": "Vanille",
         "deltaCents": 0
        }
       ]
      },
      {
       "id": "supplement",
       "label": "Supplément (+1,50 €)",
       "required": false,
       "min": 0,
       "max": 1,
       "choices": [
        {
         "label": "KitKat",
         "deltaCents": 150
        },
        {
         "label": "Oreo",
         "deltaCents": 150
        },
        {
         "label": "Nutella",
         "deltaCents": 150
        },
        {
         "label": "Twix",
         "deltaCents": 150
        },
        {
         "label": "Kinder Bueno",
         "deltaCents": 150
        }
       ]
      }
     ],
     "image": "/assets/food716/items/milkshake.jpg"
    },
    {
     "id": "tarte",
     "name": "Tarte au choix",
     "priceCents": 400,
     "ingredients": [],
     "sauceRequired": false,
     "groups": [],
     "image": "/assets/food716/items/tarte.jpg"
    },
    {
     "id": "tiramisu",
     "name": "Tiramisu",
     "priceCents": 500,
     "ingredients": [],
     "sauceRequired": false,
     "groups": [],
     "image": "/assets/food716/items/tiramisu.jpg"
    },
    {
     "id": "canette",
     "name": "Canette 33 cl",
     "priceCents": 200,
     "desc": "Coca-Cola, Fanta, Sprite…",
     "ingredients": [],
     "sauceRequired": false,
     "groups": [
      {
       "id": "boisson",
       "label": "Boisson",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Coca-Cola",
         "deltaCents": 0
        },
        {
         "label": "Coca-Cola Zéro",
         "deltaCents": 0
        },
        {
         "label": "Fanta",
         "deltaCents": 0
        },
        {
         "label": "Sprite",
         "deltaCents": 0
        },
        {
         "label": "Oasis",
         "deltaCents": 0
        },
        {
         "label": "Ice Tea",
         "deltaCents": 0
        }
       ]
      }
     ],
     "image": "/assets/food716/items/canette.jpg"
    },
    {
     "id": "eau-petite",
     "name": "Petite bouteille d'eau",
     "priceCents": 150,
     "ingredients": [],
     "sauceRequired": false,
     "groups": [],
     "image": "/assets/food716/items/eau-petite.jpg"
    },
    {
     "id": "grande-bouteille",
     "name": "Grande bouteille",
     "priceCents": 400,
     "ingredients": [],
     "sauceRequired": false,
     "groups": [
      {
       "id": "boisson",
       "label": "Boisson",
       "required": true,
       "min": 1,
       "max": 1,
       "choices": [
        {
         "label": "Coca-Cola",
         "deltaCents": 0
        },
        {
         "label": "Fanta",
         "deltaCents": 0
        },
        {
         "label": "Sprite",
         "deltaCents": 0
        },
        {
         "label": "Eau",
         "deltaCents": 0
        }
       ]
      }
     ],
     "image": "/assets/food716/items/grande-bouteille.jpg"
    }
   ]
  }
 ]
};
