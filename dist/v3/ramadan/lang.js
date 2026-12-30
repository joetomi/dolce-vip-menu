// العربية والإنجليزية: النص العربي يبقى في index.html، وترجمته هنا. أي نص عربي جديد في الصفحة تُضاف ترجمته إلى EN
// الملفات الأخرى تستعمل dolceLang.t('عربي', 'English') للنصوص المتغيرة، وتستمع إلى الحدث dolce:lang
(() => {
  const EN = {
    /* الأعلى والملاحظة */
    'رمضان كريم': 'Ramadan Kareem',
    'اختر أصنافك من المنيو، ثم أكمل الحجز من السلة': 'Choose your dishes, then complete your booking from the basket',
    'ملاحظة لضيوفنا': 'A note for our guests',
    'حرصًا على راحتكم وخصوصية أجواء المكان، نود إعلامكم بأن يُمنع اصطحاب الأطفال دون عمر 12 سنة': 'To keep the atmosphere calm and comfortable for everyone, we welcome guests aged 12 and over.',
    'كما نحيطكم علمًا بأن المطعم داخلي فقط ولا تتوفر طلبات خارجية': 'We are dine-in only. Takeaway and delivery are not available.',
    'شكرًا لتفهّمكم، ونسعد باستقبالكم في': 'Thank you for your understanding. We look forward to welcoming you to',
    'شعار DOLCE': 'DOLCE logo', 'روابط المطعم': 'Restaurant links', 'إنستغرام Dolce Sky': 'Dolce Sky on Instagram', 'إنستغرام': 'Instagram',
    'موقع المطعم على الخريطة': 'Find the restaurant on the map', 'الموقع على الخريطة': 'Find us on the map',

    /* الأقسام */
    'المنيو': 'Menu', 'الأطباق': 'Food', 'المشروبات': 'Drinks', 'الأطباق الرئيسية': 'Main Courses', 'المشروبات والقهوة': 'Coffee & Cold Drinks',
    'المقبلات والشوربة': 'Starters & Soups', 'السلطات': 'Salads', 'الباستا': 'Pasta',
    'المشروبات الساخنة': 'Hot Drinks', 'اللاتيه والمشروبات': 'Specialty Lattes', 'ماتشا وشاي': 'Matcha & Tea', 'الريفريشر': 'Refreshers', 'كوكتيلات': 'Fruit Cocktails',
    'فرابتشينو': 'Frappés', 'موكتيلات وتواقيع دولتشي': 'Dolce Signature Mocktails', 'الموهيتو': 'Mojitos', 'الصحة والديتوكس': 'Healthy & Detox', 'ميلك شيك': 'Milkshakes',
    'د.ل': 'LYD',

    /* المقبلات والسلطات */
    'قمبري بانيه': 'Breaded Shrimp', 'تشكن استربس': 'Chicken Strips', 'شوربة قمبري': 'Shrimp Soup', 'شوربة فقاع': 'Mushroom Soup', 'شوربة الشيف': 'Chef’s Soup',
    'سلطة فواكه البحر': 'Seafood Salad', 'سلطة الالاسكا': 'Alaska Salad', 'سلطة الاخطبوط': 'Octopus Salad', 'سلطة سيزر': 'Caesar Salad', 'سلطة صحية': 'Healthy Salad', 'سلطة الشمندر': 'Beetroot Salad',

    /* الأطباق الرئيسية */
    'رافيولي بالسلمون': 'Salmon Ravioli', 'صلصة روزي، جبن بارميزان، سلمون': 'Rosé sauce, Parmesan, salmon',
    'رافيولي بالريكوتا والسبانخ': 'Ricotta & Spinach Ravioli', 'صلصة الفلفل الأحمر، جبن بارميزان': 'Red pepper sauce, Parmesan',
    'رافيولي ترافل': 'Truffle Ravioli', 'صوص ترافيل، أعشاب، كريمة': 'Truffle sauce, herbs, cream',
    'شرائح سمك مشوي': 'Grilled Fish Fillets', 'شرائح سمك، بطاطة مهروسة، خضروات': 'Fish fillets, mashed potatoes, vegetables',
    'روزيتو ترافل': 'Truffle Risotto', 'روزيتو بيستو': 'Pesto Risotto',
    'تشكن فرايد برشمال': 'Fried Chicken with Béchamel', 'شرائح دجاج بانيه، جبنة، صلصة، برشمال، باستا': 'Breaded chicken fillets, cheese, sauce, béchamel, pasta',
    'تشكن برمنجانو': 'Chicken Parmigiana', 'شرائح دجاج بانيه، كريمة، فاصوليا حمراء، فلفل حلو، خضروات': 'Breaded chicken fillets, cream, red beans, sweet peppers, vegetables',
    'سلمون بالكريمة': 'Creamy Salmon', 'سلمون، صلصة كريمة، بطاط مهروسة، خضروات': 'Salmon, cream sauce, mashed potatoes, vegetables',
    'سلمون بالزعفران': 'Saffron Salmon', 'فيليه سلمون، صلصة الزعفران، بطاطا مهروسة، خضار': 'Salmon fillet, saffron sauce, mashed potatoes, vegetables',

    /* الباستا */
    'باستا بولونيز': 'Bolognese Pasta', 'باستا شمندر (بنجر)': 'Beetroot Pasta', 'باستا بيستو بوراتا': 'Pesto Burrata Pasta', 'باستا ترافل': 'Truffle Pasta',
    'باستا الفريدو': 'Alfredo Pasta', 'باستا غلال البحر': 'Seafood Pasta', 'باستا بينك بالروبيان': 'Pink Sauce Shrimp Pasta',

    /* المشروبات الساخنة */
    'ريستريتو': 'Ristretto', 'قهوة مركزة، شوت صغير': 'A short, concentrated shot',
    'إسبريسو': 'Espresso', 'دوبيو': 'Doppio', 'قهوة دبل': 'Double espresso',
    'لونجو': 'Lungo', 'قهوة باستخلاص أطول وتركيز أخف': 'A longer, lighter extraction',
    'أمريكانو': 'Americano', 'إسبريسو ماكياتو': 'Espresso Macchiato', 'قهوة مع فوم حليب': 'Espresso with milk foam',
    'كون بانا': 'Con Panna', 'قهوة مع كريمة شانتيلي وكاكاو': 'Espresso with whipped cream and cocoa',
    'باراكيتو': 'Barraquito', 'قهوة، حليب مكثف، فانيليا، قرفة وزست ليمون': 'Espresso, condensed milk, vanilla, cinnamon and lemon zest',
    'كافي بومبون': 'Café Bombón', 'قهوة، حليب مكثف وفوم حليب': 'Espresso, condensed milk and milk foam',
    'كورتادو': 'Cortado', 'قهوة وحليب بنسبة 50/50': 'Equal parts espresso and milk',
    'فلات وايت': 'Flat White', 'قهوة وحليب ناعمة مع فوم خفيف': 'Smooth espresso and milk with light foam',
    'كابوتشينو كلاسيك': 'Classic Cappuccino', 'ثلث قهوة، ثلث حليب وثلث فوم': 'Equal parts espresso, milk and foam',
    'كافي لاتيه': 'Caffè Latte', 'قهوة وحليب، مع فوم حليب وحليب إضافي': 'Espresso with extra milk and milk foam',
    'سينامون لاتيه': 'Cinnamon Latte', 'قهوة، حليب، قرفة وسكر بني': 'Espresso, milk, cinnamon and brown sugar',
    'كافي موكا': 'Caffè Mocha', 'قهوة، صوص شوكولاتة، حليب وشانتيلي': 'Espresso, chocolate sauce, milk and whipped cream',
    'أفوجاتو': 'Affogato', 'قهوة، مثلجات فانيليا وفستق مطحون للزينة': 'Espresso over vanilla ice cream, topped with crushed pistachios',
    'سويت ماتشا لاتيه': 'Sweet Matcha Latte', 'بودرة ماتشا، حليب وفانيليا': 'Matcha, milk and vanilla',
    'كابوتشينو بروليه': 'Cappuccino Brûlée', 'قهوة، حليب، فوم، سكر بني وصوص كراميل': 'Espresso, milk, foam, brown sugar and caramel sauce',
    'شوكولاتة ساخنة': 'Hot Chocolate', 'مزيج من الشوكولاتة السوداء والشوكولاتة بالحليب': 'A blend of dark and milk chocolate',

    /* اللاتيه */
    'سبانيش لاتيه': 'Spanish Latte', 'قهوة، حليب مكثف وحليب': 'Espresso, condensed milk and milk',
    'بيستاشيو لاتيه': 'Pistachio Latte', 'قهوة، صوص بيستاشيو وحليب': 'Espresso, pistachio sauce and milk',
    'لوتس لاتيه': 'Lotus Latte', 'صوص لوتس، قهوة وحليب': 'Lotus sauce, espresso and milk',
    'كراميل لاتيه ماكياتو': 'Caramel Latte Macchiato', 'قهوة، حليب، سيروب فانيليا وتوبينغ كراميل': 'Espresso, milk, vanilla syrup and caramel topping',
    'فانيليا لاتيه ماكياتو': 'Vanilla Latte Macchiato', 'قهوة، حليب وسيروب فانيليا': 'Espresso, milk and vanilla syrup',
    'بندق لاتيه ماكياتو': 'Hazelnut Latte Macchiato', 'قهوة، حليب وسيروب بندق': 'Espresso, milk and hazelnut syrup',
    'كوكونت لاتيه ماكياتو': 'Coconut Latte Macchiato', 'قهوة، حليب وبيوريه كوكونت': 'Espresso, milk and coconut purée',
    'كوكيز لاتيه ماكياتو': 'Cookie Latte Macchiato', 'قهوة، حليب وسيروب كوكيز': 'Espresso, milk and cookie syrup',
    'دالغونا': 'Dalgona', 'حليب وفوم قهوة': 'Milk topped with whipped coffee',
    'بيستاشيو دالغونا': 'Pistachio Dalgona', 'حليب، صوص بيستاشيو وفوم قهوة': 'Milk, pistachio sauce and whipped coffee',

    /* ماتشا وشاي */
    'آيس تروبيكال ماتشا لاتيه': 'Iced Tropical Matcha Latte', 'ماتشا، بيوريه مانجو، بيوريه كوكو، ثلج، كولد فوم وحليب': 'Matcha, mango purée, coconut purée, milk, ice and cold foam',
    'آيس بينك ماتشا لاتيه': 'Iced Pink Matcha Latte', 'ماتشا، بيوريه فراولة، سيروب ورد، ثلج، كولد فوم وحليب': 'Matcha, strawberry purée, rose syrup, milk, ice and cold foam',
    'آيس وايت فانيليا ماتشا': 'Iced White Vanilla Matcha', 'ماتشا، شوكولاتة بيضاء، سيروب فانيليا، حليب، كولد فوم وثلج': 'Matcha, white chocolate, vanilla syrup, milk, ice and cold foam',
    'كوكونت ماتشا سباركلز': 'Sparkling Coconut Matcha', 'ماتشا، سيروب فانيليا، بيوريه كوكونت، عصير ليمون ومياه غازية': 'Matcha, vanilla syrup, coconut purée, lemon juice and sparkling water',
    'شاي مثلج': 'Iced Tea', 'شاي أسود، عسل، ليمون وثلج. النكهات: خوخ، باشن فروت، مانجا فانيليا، أناناس نعنع': 'Black tea, honey, lemon and ice. Flavours: peach, passion fruit, mango vanilla, pineapple mint',

    /* الريفريشر والكوكتيلات */
    'مانجو وبيري': 'Mango & Berry', 'حليب، مثلجات فانيليا، بيوريه مانجو، بيوريه راسبيري، ثلج وشانتيلي': 'Milk, vanilla ice cream, mango purée, raspberry purée, ice and whipped cream',
    'بارادايس': 'Paradise', 'حليب، مثلجات فانيليا، أناناس، بيوريه كوكو، بيوريه باشن فروت، ثلج وشانتيلي': 'Milk, vanilla ice cream, pineapple, coconut purée, passion fruit purée, ice and whipped cream',
    'روبي جاردن': 'Ruby Garden', 'حليب، مثلجات فانيليا، كيوي، بيوريه تفاح أخضر، سيروب رمان، ثلج وشانتيلي': 'Milk, vanilla ice cream, kiwi, green apple purée, pomegranate syrup, ice and whipped cream',
    'كوكتيل الفواكه الحمراء': 'Red Fruit Cocktail', 'فراولة، توت، دراجون فروت وأناناس': 'Strawberry, berries, dragon fruit and pineapple',
    'كوكتيل الفواكه الصفراء': 'Yellow Fruit Cocktail', 'مانجا، خوخ، تفاح وبرتقال': 'Mango, peach, apple and orange',

    /* فرابتشينو */
    'فرابتشينو شوكولاتة': 'Chocolate Frappé', 'حليب، ثلج، قاعدة فرابتشينو، قهوة، صوص شوكولاتة وشانتيلي': 'Milk, ice, frappé base, coffee, chocolate sauce and whipped cream',
    'فرابتشينو كوكو شوكو': 'Coco-Choco Frappé', 'حليب، ثلج، قاعدة فرابتشينو، قهوة، بيوريه كوكو، شوكولاتة وشانتيلي': 'Milk, ice, frappé base, coffee, coconut purée, chocolate and whipped cream',
    'فرابتشينو كراميل': 'Caramel Frappé', 'حليب، ثلج، قاعدة فرابتشينو، قهوة، صوص كراميل وشانتيلي': 'Milk, ice, frappé base, coffee, caramel sauce and whipped cream',
    'فرابتشينو بيستاشيو': 'Pistachio Frappé', 'حليب، ثلج، قاعدة فرابتشينو، قهوة، صوص بيستاشيو وشانتيلي': 'Milk, ice, frappé base, coffee, pistachio sauce and whipped cream',

    /* موكتيلات وموهيتو */
    'فيرجن بيناكولادا': 'Virgin Piña Colada', 'جوز الهند، أناناس وليمون': 'Coconut, pineapple and lemon',
    'بورا بورا': 'Bora Bora', 'أناناس، باشن فروت، سيروب رمان وليمون': 'Pineapple, passion fruit, pomegranate syrup and lemon',
    'إل كاندرا': 'El Kandra', 'أناناس، جوز الهند، فانيليا، بلو وليمون': 'Pineapple, coconut, vanilla, blue syrup and lemon',
    'سان فرانسيسكو': 'San Francisco', 'أناناس، برتقال، بلو، رمان، موز وليمون': 'Pineapple, orange, blue syrup, pomegranate, banana and lemon',
    'زمرد': 'Emerald', 'كوكو، مانجو، نعنع، برتقال، أناناس وليمون': 'Coconut, mango, mint, orange, pineapple and lemon',
    'سانتانا': 'Santana', 'فراولة، باشن فروت، بابل قيم وليمون': 'Strawberry, passion fruit, bubble gum and lemon',
    'موهيتو كلاسيك وبوست': 'Classic Mojito & Boost', 'موهيتو فواكه الغابة': 'Forest Fruit Mojito', 'موهيتو بلو': 'Blue Mojito', 'موهيتو كيوي': 'Kiwi Mojito', 'موهيتو فراولة': 'Strawberry Mojito',

    /* ديتوكس وميلك شيك */
    'ديتوكس الخيار': 'Cucumber Detox', 'خيار، تفاح أخضر، كيوي، نعنع وليمون': 'Cucumber, green apple, kiwi, mint and lemon',
    'ديتوكس التفاح والزنجبيل': 'Apple & Ginger Detox', 'تفاح، زنجبيل، برتقال، ليمون وعسل': 'Apple, ginger, orange, lemon and honey',
    'أفوكادو دريم': 'Avocado Dream', 'أفوكادو، عسل، حليب، ثلج وموز': 'Avocado, honey, milk, ice and banana',
    'أفوكادو ستروبيري دريم': 'Avocado Strawberry Dream', 'أفوكادو، عسل، حليب، ثلج وفراولة': 'Avocado, honey, milk, ice and strawberry',
    'ألتيمت شوكولاتة': 'Ultimate Chocolate', 'حليب، مثلجات شوكولاتة، صوص شوكولاتة، نوتيلا وشانتيلي': 'Milk, chocolate ice cream, chocolate sauce, Nutella and whipped cream',
    'ستروبيري دريم': 'Strawberry Dream', 'حليب، مثلجات فانيليا، فراولة، بيوريه فراولة وورد وشانتيلي': 'Milk, vanilla ice cream, strawberries, strawberry and rose purée, and whipped cream',
    'أوريو كراش': 'Oreo Crush', 'حليب، مثلجات فانيليا، أوريو، صوص شوكولاتة وشانتيلي': 'Milk, vanilla ice cream, Oreo, chocolate sauce and whipped cream',

    /* السلة */
    'سلة دولتشي سكاي': 'Your Basket', 'إفراغ السلة': 'Clear basket', 'إفراغ': 'Clear', 'إغلاق السلة': 'Close basket', 'إغلاق': 'Close',
    'راجع أصنافك، ثم أكمل الحجز ليصل طلبك إلى المطعم مع موعدك.': 'Check your order, then complete your booking so the restaurant receives them together.',
    'لم تختر شيئًا بعد. اضغط علامة + بجانب أي صنف وسيظهر هنا.': 'Your basket is empty. Tap + next to any item to add it here.',
    'المجموع': 'Total', 'أكمل الحجز': 'Complete booking',
    'إفراغ السلة؟': 'Clear your basket?', 'سيُحذف كل ما اخترته': 'All your items will be removed', 'نعم، أفرغها': 'Yes, clear it', 'إلغاء': 'Cancel',

    /* الحجز */
    'السلة': 'Basket', 'وقت الإفطار': 'Iftar time', 'اليوم': 'Date', 'اختر اليوم': 'Choose a date', 'عدد الضيوف': 'Guests', 'زيادة عدد الضيوف': 'Add a guest', 'إنقاص عدد الضيوف': 'Remove a guest',
    'نستقبل الضيوف من عمر 12 سنة فما فوق': 'We welcome guests aged 12 and over', 'متابعة': 'Continue', 'تعديل': 'Edit',
    'الاسم': 'Name', 'رقم الواتساب': 'WhatsApp number', 'ملاحظة': 'Note', '(اختياري)': '(optional)', 'إرسال طلب الحجز': 'Send booking request',
    'تأكد أن الرقم عليه واتساب، فالمطعم سيتواصل معك عليه لتأكيد الحجز.': 'Please make sure this number is on WhatsApp. The restaurant will use it to confirm your booking.',
    'وصلنا طلب حجزك': 'We’ve received your request', 'سيتواصل معك المطعم على واتساب': 'The restaurant will message you on WhatsApp at',
    'لتأكيد الطاولة. الحجز غير مؤكد حتى ذلك الوقت.': 'to confirm your table. Your booking is not confirmed until then.',
    'رقم الطلب': 'Request number', 'نسخة معاينة: لم يُرسل شيء إلى المطعم': 'Preview: nothing was sent to the restaurant', 'تم': 'Done',

    /* التقييم */
    'قيّم تجربة دولتشي سكاي': 'Rate your Dolce Sky experience', 'ملاحظاتكم تساهم في الحفاظ على مستوى الخدمة والجودة في Dolce Sky': 'Your feedback helps us maintain our standards of service and quality',
    'السؤال 1 من 5': 'Question 1 of 5', 'السؤال السابق': 'Previous question', 'السابق': 'Back',
    'تم الإرسال بنجاح': 'Sent successfully', 'شكرًا لمشاركتك': 'Thank you for your feedback', 'وصلت ملاحظاتك إلى إدارة Dolce Sky مباشرة، ونعمل دائمًا على تطوير تجربتكم.': 'Your comments have gone straight to the Dolce Sky management team. We are always working to improve your experience.', 'إرسال تقييم آخر': 'Send another review',
    '1. ما تقييمك لسرعة تقديم الخدمة؟': '1. How would you rate the speed of service?', 'سرعة الخدمة': 'Speed of service',
    '2. كيف تقيّم جودة الأكل والمشروبات؟': '2. How would you rate the quality of the food and drinks?', 'جودة الأكل والمشروبات': 'Food and drink quality',
    '3. ما رأيك في تعامل طاقم الضيافة والاستقبال؟': '3. How would you rate our hosts and waiting staff?', 'تعامل طاقم العمل': 'Staff service',
    '4. كيف تقيّم نظافة وأجواء المكان العامة؟': '4. How would you rate the cleanliness and atmosphere?', 'أجواء ونظافة المكان': 'Cleanliness and atmosphere',
    'ممتاز': 'Excellent', 'جيد': 'Good', 'ضعيف': 'Poor',
    '5. تفاصيل إضافية وملاحظاتك': '5. Your details and comments', 'رقم الطاولة': 'Table number', 'مثال: 4': 'e.g. 4', 'اسمك الكريم': 'Your name', 'رقم الهاتف': 'Phone number',
    'الملاحظات والتعليقات': 'Comments', 'شاركنا ملاحظاتك أو أي اقتراح تود إيصاله للإدارة...': 'Share your comments or any suggestions for our management team', 'إرسال التقييم': 'Send feedback',
  };
  const TITLE = 'Dolce Sky | Ramadan Menu', KEY = 'dolce-lang';
  const root = document.documentElement, arabic = /[\u0600-\u06ff]/, missing = [];
  const translate = text => {
    const key = text.replace(/\s+/g, ' ').trim();
    if (Object.hasOwn(EN, key)) return EN[key];
    const add = key.match(/^أضف (.+) إلى السلة$/);
    if (add && Object.hasOwn(EN, add[1])) return `Add ${EN[add[1]]} to basket`;
    missing.push(key); // الاختبار يتأكد أنها فارغة
    return text;
  };

  // كل نص عربي ثابت في الصفحة مع ترجمته: [ضعه، العربي، الإنجليزي]
  const pairs = [[text => { document.title = text; }, document.title, TITLE]];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, node => node.parentElement.closest('script, style, .lang') || !arabic.test(node.data) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT);
  while (walk.nextNode()) {
    const node = walk.currentNode, ar = node.data, own = node.parentElement.dataset.en;
    pairs.push([text => { node.data = text; }, ar, ar.match(/^\s*/)[0] + (own || translate(ar)) + ar.match(/\s*$/)[0]]);
  }
  for (const name of ['aria-label', 'title', 'placeholder', 'data-name', 'data-chip']) for (const el of document.querySelectorAll(`[${name}]`)) {
    const ar = el.getAttribute(name);
    if (arabic.test(ar) && !el.closest('.lang')) pairs.push([text => el.setAttribute(name, text), ar, translate(ar)]);
  }

  const buttons = [...document.querySelectorAll('.lang button')];
  function apply(lang) {
    const en = lang === 'en';
    root.lang = lang; root.dir = en ? 'ltr' : 'rtl';
    for (const [put, ar, text] of pairs) put(en ? text : ar);
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.lang === lang));
  }
  window.dolceLang = { get en() { return root.lang === 'en'; }, t: (ar, en) => root.lang === 'en' ? en : ar, missing };

  for (const button of buttons) button.addEventListener('click', () => {
    if (button.lang === root.lang) return;
    apply(button.lang);
    try { localStorage.setItem(KEY, button.lang); } catch { /* التخزين مغلق: الاختيار لهذه الزيارة */ }
    const url = new URL(location.href);
    if (url.searchParams.has('lang')) { url.searchParams.set('lang', button.lang); history.replaceState(history.state, '', url); }
    dispatchEvent(new Event('dolce:lang'));
  });
  apply(root.lang); // حددها السطر الأول في الصفحة، من الرابط ?lang=en أو من آخر اختيار
  root.classList.remove('is-switching');
})();
