// Direct static imports of all 30 supplied food photographs from FLAME_AND_BUN_30_FOOD_IMAGES.
// Every menu item maps 1-to-1 to its dedicated local photograph with zero reuse.

import img01FlameClassic from '../../FLAME_AND_BUN_30_FOOD_IMAGES/01_SIGNATURE_BURGERS/01_flame-classic.png';
import img02DoubleSmash from '../../FLAME_AND_BUN_30_FOOD_IMAGES/01_SIGNATURE_BURGERS/02_double-smash.png';
import img03BbqBacon from '../../FLAME_AND_BUN_30_FOOD_IMAGES/01_SIGNATURE_BURGERS/03_bbq-bacon.png';
import img04MushroomSwiss from '../../FLAME_AND_BUN_30_FOOD_IMAGES/01_SIGNATURE_BURGERS/04_mushroom-swiss.png';
import img05InfernoBurger from '../../FLAME_AND_BUN_30_FOOD_IMAGES/01_SIGNATURE_BURGERS/05_inferno-burger.png';

import img06CrispyChicken from '../../FLAME_AND_BUN_30_FOOD_IMAGES/02_CHICKEN_BURGERS/06_crispy-chicken.png';
import img07SpicyChicken from '../../FLAME_AND_BUN_30_FOOD_IMAGES/02_CHICKEN_BURGERS/07_spicy-chicken.png';
import img08ChickenSupreme from '../../FLAME_AND_BUN_30_FOOD_IMAGES/02_CHICKEN_BURGERS/08_chicken-supreme.png';
import img09HoneyMustard from '../../FLAME_AND_BUN_30_FOOD_IMAGES/02_CHICKEN_BURGERS/09_honey-mustard.png';
import img10CheeseCrunch from '../../FLAME_AND_BUN_30_FOOD_IMAGES/02_CHICKEN_BURGERS/10_cheese-crunch.png';

import img11ChickenTenders from '../../FLAME_AND_BUN_30_FOOD_IMAGES/03_CRISPY_AND_SIDES/11_chicken-tenders.png';
import img12HotWings from '../../FLAME_AND_BUN_30_FOOD_IMAGES/03_CRISPY_AND_SIDES/12_hot-wings.png';
import img13ClassicFries from '../../FLAME_AND_BUN_30_FOOD_IMAGES/03_CRISPY_AND_SIDES/13_classic-fries.png';
import img14OnionRings from '../../FLAME_AND_BUN_30_FOOD_IMAGES/03_CRISPY_AND_SIDES/14_onion-rings.png';
import img15MozzarellaSticks from '../../FLAME_AND_BUN_30_FOOD_IMAGES/03_CRISPY_AND_SIDES/15_mozzarella-sticks.png';

import img16CheddarFries from '../../FLAME_AND_BUN_30_FOOD_IMAGES/04_LOADED_FRIES/16_cheddar-fries.png';
import img17BbqLoadedFries from '../../FLAME_AND_BUN_30_FOOD_IMAGES/04_LOADED_FRIES/17_bbq-loaded-fries.png';
import img18BaconCheeseFries from '../../FLAME_AND_BUN_30_FOOD_IMAGES/04_LOADED_FRIES/18_bacon-cheese-fries.png';
import img19MexicanFries from '../../FLAME_AND_BUN_30_FOOD_IMAGES/04_LOADED_FRIES/19_mexican-fries.png';
import img20ChickenRanchFries from '../../FLAME_AND_BUN_30_FOOD_IMAGES/04_LOADED_FRIES/20_chicken-ranch-fries.png';

import img21ChickenWrap from '../../FLAME_AND_BUN_30_FOOD_IMAGES/05_WRAPS/21_chicken-wrap.png';
import img22BeefWrap from '../../FLAME_AND_BUN_30_FOOD_IMAGES/05_WRAPS/22_beef-wrap.png';
import img23SpicyWrap from '../../FLAME_AND_BUN_30_FOOD_IMAGES/05_WRAPS/23_spicy-wrap.png';
import img24AvocadoWrap from '../../FLAME_AND_BUN_30_FOOD_IMAGES/05_WRAPS/24_avocado-wrap.png';
import img25CaesarWrap from '../../FLAME_AND_BUN_30_FOOD_IMAGES/05_WRAPS/25_caesar-wrap.png';

import img26FreshLemonade from '../../FLAME_AND_BUN_30_FOOD_IMAGES/06_DRINKS_AND_DESSERTS/26_fresh-lemonade.png';
import img27StrawberryMilkshake from '../../FLAME_AND_BUN_30_FOOD_IMAGES/06_DRINKS_AND_DESSERTS/27_strawberry-milkshake.png';
import img28IcedCaramelCoffee from '../../FLAME_AND_BUN_30_FOOD_IMAGES/06_DRINKS_AND_DESSERTS/28_iced-caramel-coffee.png';
import img29ChocolateBrownie from '../../FLAME_AND_BUN_30_FOOD_IMAGES/06_DRINKS_AND_DESSERTS/29_chocolate-brownie.png';
import img30VanillaSundae from '../../FLAME_AND_BUN_30_FOOD_IMAGES/06_DRINKS_AND_DESSERTS/30_vanilla-sundae.png';

export const PRODUCT_IMAGES = {
  flameClassic: img01FlameClassic,
  doubleSmash: img02DoubleSmash,
  bbqBacon: img03BbqBacon,
  mushroomSwiss: img04MushroomSwiss,
  infernoBurger: img05InfernoBurger,
  crispyChicken: img06CrispyChicken,
  spicyChicken: img07SpicyChicken,
  chickenSupreme: img08ChickenSupreme,
  honeyMustard: img09HoneyMustard,
  cheeseCrunch: img10CheeseCrunch,
  chickenTenders: img11ChickenTenders,
  hotWings: img12HotWings,
  classicFries: img13ClassicFries,
  onionRings: img14OnionRings,
  mozzarellaSticks: img15MozzarellaSticks,
  cheddarFries: img16CheddarFries,
  bbqLoadedFries: img17BbqLoadedFries,
  baconCheeseFries: img18BaconCheeseFries,
  mexicanFries: img19MexicanFries,
  chickenRanchFries: img20ChickenRanchFries,
  chickenWrap: img21ChickenWrap,
  beefWrap: img22BeefWrap,
  spicyWrap: img23SpicyWrap,
  avocadoWrap: img24AvocadoWrap,
  caesarWrap: img25CaesarWrap,
  freshLemonade: img26FreshLemonade,
  strawberryMilkshake: img27StrawberryMilkshake,
  icedCaramelCoffee: img28IcedCaramelCoffee,
  chocolateBrownie: img29ChocolateBrownie,
  vanillaSundae: img30VanillaSundae,
} as const;

export const IMAGE_PRESET_OPTIONS = [
  { label: 'Flame Classic Burger', value: img01FlameClassic },
  { label: 'Double Smash Burger', value: img02DoubleSmash },
  { label: 'BBQ Bacon Burger', value: img03BbqBacon },
  { label: 'Mushroom Swiss Burger', value: img04MushroomSwiss },
  { label: 'Inferno Burger', value: img05InfernoBurger },
  { label: 'Crispy Chicken Burger', value: img06CrispyChicken },
  { label: 'Spicy Chicken Burger', value: img07SpicyChicken },
  { label: 'Chicken Supreme', value: img08ChickenSupreme },
  { label: 'Honey Mustard Chicken', value: img09HoneyMustard },
  { label: 'Cheese Crunch Chicken', value: img10CheeseCrunch },
  { label: 'Chicken Tenders', value: img11ChickenTenders },
  { label: 'Hot Wings', value: img12HotWings },
  { label: 'Classic Fries', value: img13ClassicFries },
  { label: 'Onion Rings', value: img14OnionRings },
  { label: 'Mozzarella Sticks', value: img15MozzarellaSticks },
  { label: 'Cheddar Fries', value: img16CheddarFries },
  { label: 'BBQ Loaded Fries', value: img17BbqLoadedFries },
  { label: 'Bacon Cheese Fries', value: img18BaconCheeseFries },
  { label: 'Mexican Fries', value: img19MexicanFries },
  { label: 'Chicken Ranch Fries', value: img20ChickenRanchFries },
  { label: 'Chicken Wrap', value: img21ChickenWrap },
  { label: 'Beef Wrap', value: img22BeefWrap },
  { label: 'Spicy Wrap', value: img23SpicyWrap },
  { label: 'Avocado Wrap', value: img24AvocadoWrap },
  { label: 'Caesar Wrap', value: img25CaesarWrap },
  { label: 'Fresh Lemonade', value: img26FreshLemonade },
  { label: 'Strawberry Milkshake', value: img27StrawberryMilkshake },
  { label: 'Iced Caramel Coffee', value: img28IcedCaramelCoffee },
  { label: 'Chocolate Brownie', value: img29ChocolateBrownie },
  { label: 'Vanilla Sundae', value: img30VanillaSundae },
];
