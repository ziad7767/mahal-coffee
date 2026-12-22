(function () {
  const size = { id: 'size', label: 'الحجم', type: 'one', options: [{ id: 'reg', label: 'عادي', add: 0 }, { id: 'lg', label: 'كبير', add: 20 }] };
  const milk = { id: 'milk', label: 'اللبن', type: 'one', options: [{ id: 'full', label: 'كامل الدسم', add: 0 }, { id: 'skim', label: 'خالي الدسم', add: 0 }, { id: 'oat', label: 'شوفان', add: 25 }, { id: 'almond', label: 'لوز', add: 25 }] };
  const extra = { id: 'extra', label: 'إضافات', type: 'many', options: [{ id: 'shot', label: 'شوت إسبريسو', add: 20 }, { id: 'van', label: 'فانيليا', add: 15 }, { id: 'car', label: 'كراميل', add: 15 }] };
  const sugar = { id: 'sugar', label: 'السكر', type: 'one', options: [{ id: 'sada', label: 'سادة', add: 0 }, { id: 'riha', label: 'ع الريحة', add: 0 }, { id: 'mazbut', label: 'مظبوط', add: 0 }, { id: 'ziyada', label: 'زيادة', add: 0 }] };
  const spice = { id: 'spice', label: 'التحويجة', type: 'one', options: [{ id: 'plain', label: 'من غير', add: 0 }, { id: 'hel', label: 'بالهيل', add: 5 }] };
  const sweet = { id: 'sweet', label: 'التحلية', type: 'one', options: [{ id: 'none', label: 'من غير سكر', add: 0 }, { id: 'light', label: 'خفيفة', add: 0 }, { id: 'norm', label: 'عادية', add: 0 }] };
  const warm = { id: 'warm', label: 'نسخّنه؟', type: 'one', options: [{ id: 'yes', label: 'أيوه', add: 0 }, { id: 'no', label: 'لأ، كده تمام', add: 0 }] };
  const shots = { id: 'shots', label: 'الشوت', type: 'one', options: [{ id: 's', label: 'سنجل', add: 0 }, { id: 'd', label: 'دوبل', add: 20 }] };
  const grind = { id: 'grind', label: 'الطحنة', type: 'one', options: [{ id: 'whole', label: 'حب صحيح', add: 0 }, { id: 'turk', label: 'تركي', add: 0 }, { id: 'esp', label: 'إسبريسو', add: 0 }, { id: 'filter', label: 'فلتر', add: 0 }] };

  const none = { id: 'none', label: 'من غير', add: 0 };
  const mix = [
    { id: 'base', label: 'الأساس', type: 'one', options: [{ id: 'esp', label: 'إسبريسو دوبل', add: 0 }, { id: 'cold', label: 'كولد برو', add: 10 }, { id: 'matcha', label: 'ماتشا', add: 15 }, { id: 'kark', label: 'كركديه', add: 0 }] },
    { id: 'temp', label: 'سخن ولا ساقع؟', type: 'one', options: [{ id: 'ice', label: 'تلج عادي', add: 0 }, { id: 'more', label: 'تلج كتير', add: 0 }, { id: 'hot', label: 'سخن', add: 0 }] },
    { id: 'milk2', label: 'اللبن', type: 'one', options: [none, { id: 'full', label: 'كامل الدسم', add: 15 }, { id: 'oat', label: 'لبن شوفان', add: 30 }, { id: 'almond', label: 'لبن لوز', add: 30 }, { id: 'cond', label: 'مكثف محلّى', add: 20 }] },
    { id: 'syr', label: 'النكهة', type: 'one', options: [none, { id: 'van', label: 'فانيليا', add: 15 }, { id: 'car', label: 'كراميل', add: 15 }, { id: 'honey', label: 'عسل', add: 15 }, { id: 'rose', label: 'ورد', add: 15 }] },
    { id: 'top', label: 'الوش', type: 'one', options: [none, { id: 'foam', label: 'رغوة', add: 10 }, { id: 'cream', label: 'كريمة', add: 20 }] },
    { id: 'size', label: 'الحجم', type: 'one', options: [{ id: 'reg', label: 'عادي', add: 0 }, { id: 'lg', label: 'كبير', add: 20 }] }
  ];

  window.CATS = [
    { id: 'hot', name: 'سخن', note: 'بيتقدم في فنجانه، وعلى مهله.' },
    { id: 'cold', name: 'ساقع', note: 'للأيام اللي الشمس فيها مش مستنية حد.' },
    { id: 'bakery', name: 'مخبوزات', note: 'بتطلع من الفرن كل يوم الصبح.' },
    { id: 'beans', name: 'بُن للبيت', note: 'أكياس ٢٥٠ جرام، ونطحنها لك زي ما تحب.' }
  ];
  // strength / sweet من ٠ لـ ١٠، ودي اللي «مزاجك إيه؟» بيختار بيها
  window.ITEMS = [
    { id: 'espresso', cat: 'hot', name: 'إسبريسو', price: 55, note: 'شوت مركّز بطعم كاكاو وبندق.', strength: 10, sweet: 1, opts: [shots] },
    { id: 'turkish', cat: 'hot', name: 'قهوة تركي', price: 50, note: 'على رملة سخنة، ووشّها كامل.', strength: 9, sweet: 4, opts: [sugar, spice] },
    { id: 'cortado', cat: 'hot', name: 'كورتادو', price: 75, note: 'نص قهوة ونص لبن، من غير لف.', strength: 7, sweet: 3, opts: [milk, extra] },
    { id: 'flatwhite', cat: 'hot', name: 'فلات وايت', price: 85, note: 'شوت دوبل تحت طبقة لبن ناعمة.', strength: 6, sweet: 4, opts: [size, milk, extra] },
    { id: 'cappuccino', cat: 'hot', name: 'كابتشينو', price: 80, note: 'رغوة تقيلة ورشة كاكاو لو تحب.', strength: 4, sweet: 5, opts: [size, milk, extra] },
    { id: 'v60', cat: 'hot', name: 'قهوة مقطّرة V60', price: 110, note: 'بن إثيوبي بطعم ياسمين ومشمش. ٣ دقايق تحضير.', strength: 3, sweet: 1, opts: [size] },
    { id: 'icedlatte', cat: 'cold', name: 'آيس لاتيه', price: 95, note: 'إسبريسو فوق لبن ساقع وتلج.', strength: 4, sweet: 4, opts: [size, milk, extra] },
    { id: 'spanish', cat: 'cold', name: 'سبانش لاتيه', price: 110, note: 'لبن مكثف محلّى، والقهوة لسه باينة.', strength: 5, sweet: 9, opts: [size, milk, extra] },
    { id: 'coldbrew', cat: 'cold', name: 'كولد برو', price: 100, note: 'منقوعة ١٨ ساعة، ناعمة ومن غير حموضة.', strength: 9, sweet: 1, opts: [size] },
    { id: 'matcha', cat: 'cold', name: 'آيس ماتشا', price: 120, note: 'ماتشا ياباني مخفوق باليد.', strength: 2, sweet: 5, opts: [size, milk] },
    { id: 'karkade', cat: 'cold', name: 'كركديه ساقع', price: 60, note: 'كركديه أسواني منقوع بالليل.', strength: 0, sweet: 7, opts: [size, sweet] },
    { id: 'croissant', cat: 'bakery', name: 'كرواسون زبدة', price: 65, note: 'مقرمش من بره، وطبقاته باينة من جوه.', opts: [warm] },
    { id: 'cinnamon', cat: 'bakery', name: 'سينابون', price: 85, note: 'قرفة وكريمة جبن خفيفة.', opts: [warm] },
    { id: 'cookie', cat: 'bakery', name: 'كوكيز شوكولاتة', price: 45, note: 'طرية من النص، ورشة ملح بحري.', opts: [warm] },
    { id: 'cheesecake', cat: 'bakery', name: 'تشيز كيك توت', price: 120, note: 'ساقعة، وعليها توت أزرق طازة.', opts: [] },
    { id: 'bag-morning', cat: 'beans', name: 'بُن الصبح', price: 340, note: 'تحميص فاتح. ياسمين، مشمش، شاي أسود.', opts: [grind] },
    { id: 'bag-afternoon', cat: 'beans', name: 'بُن العصاري', price: 320, note: 'تحميص وسط. كراميل، بندق، برتقان.', opts: [grind] },
    { id: 'bag-night', cat: 'beans', name: 'بُن الليل', price: 330, note: 'تحميص غامق. كاكاو، قرفة، عسل أسود.', opts: [grind] }
    ,{ id: 'mix', cat: 'mix', name: 'كوبايتك', price: 65, note: 'على مزاجك بالظبط.', opts: mix }
  ].map(i => ({ ...i, img: `assets/img/${i.id}.${i.id === 'mix' ? 'svg' : 'webp'}` }));
  window.item = id => ITEMS.find(i => i.id === id);
})();
