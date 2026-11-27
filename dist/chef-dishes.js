export const defaultDishId = 'saffron-salmon';

export const chefDishes = [
  ['salmon-ravioli', 'رافيولي بالسلمون', 'Salmon Ravioli', 96, 'صلصة روزي وجبن بارميزان'],
  ['ricotta-ravioli', 'رافيولي بالريكوتا والسبانخ', 'Ricotta & Spinach Ravioli', 65, 'صلصة الفلفل الأحمر وجبن بارميزان'],
  ['grilled-fish', 'شرائح سمك مشوي', 'Grilled Fish Fillets', 105, 'شرائح سمك مع بطاطا مهروسة'],
  ['golden-chicken', 'قولدن تشكن', 'Golden Chicken', 62, 'دجاج كرسبي مع باستا بالصوص الأبيض أو البيستو'],
  ['grilled-octopus', 'أخطبوط مشوي', 'Grilled Octopus', 128, 'أخطبوط مشوي مع بطاطا مهروسة وخضار وصوص'],
  ['butter-chicken', 'صدر دجاج بالزبدة', 'Butter Chicken Breast', 69, 'صدر دجاج مع بطاطا وصلصة وخضار', '/assets/web/9509.webp'],
  ['cannelloni', 'كلّوني', 'Cannelloni', 48, ''],
  ['saffron-salmon', 'سلمون بالزعفران', 'Saffron Salmon', 198, 'فيليه سلمون بصلصة الزعفران، مع بطاطا مهروسة وخضار', '/assets/web/9508.webp']
].map(([id, name, english, price, description, image = `/assets/chef-choice/${id}.webp`]) => ({
  id, name, english, price, description, image
}));

export function findChefDish(id) {
  return chefDishes.find(dish => dish.id === id);
}
