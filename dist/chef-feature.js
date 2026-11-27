import { defaultDishId, findChefDish } from './chef-dishes.js';

export function renderChefDish(feature, dish) {
  const image = feature.querySelector('.mains-feature__visual img');
  image.removeAttribute('srcset');
  image.removeAttribute('sizes');
  image.src = dish.image;
  feature.querySelector('.mains-feature__dish-name').textContent = dish.name;
  feature.querySelector('.mains-feature__translation').textContent = dish.english;
  const description = feature.querySelector('.mains-feature__description');
  description.textContent = dish.description;
  description.hidden = !dish.description;
  feature.querySelector('.mains-feature__price strong').textContent = dish.price;
  feature.classList.toggle('mains-feature--price-only', !dish.description);
}

export async function loadChefDish() {
  try {
    const response = await fetch('/chef-choice.json', { cache: 'no-store' });
    if (response.ok) {
      const choice = await response.json();
      const dish = findChefDish(choice.dishId);
      if (dish) return dish;
    }
  } catch {
    // Keep the default display available when the selection can't be fetched.
  }
  return findChefDish(defaultDishId);
}

const publicFeature = document.querySelector('#mains.mains-feature');
if (publicFeature) {
  loadChefDish().then(dish => {
    if (dish.id !== defaultDishId) renderChefDish(publicFeature, dish);
  });
}
