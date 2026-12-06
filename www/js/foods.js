/* GainForge — quick-lookup food database (per typical serving).
   [name, serving, kcal, protein g, carbs g, fat g]
   Approximate values from common Indian food composition tables and labels.
   Home/mess portions vary — treat as estimates. */
const FOOD_DB = [
  // Breads & rotis
  ['Roti / chapati (plain)', '1 medium (40 g)', 120, 3, 18, 3.5], ['Phulka (no ghee)', '1 piece', 85, 3, 17, 0.5],
  ['Plain paratha', '1 piece', 210, 4, 28, 9], ['Aloo paratha', '1 piece', 290, 6, 38, 12], ['Paneer paratha', '1 piece', 320, 11, 32, 16],
  ['Gobi paratha', '1 piece', 250, 6, 33, 10], ['Puri', '1 piece', 100, 2, 11, 6], ['Bhatura', '1 piece', 300, 6, 38, 14],
  ['Naan (plain)', '1 piece', 260, 8, 45, 5], ['Butter naan', '1 piece', 320, 8, 46, 11], ['Kulcha', '1 piece', 280, 7, 45, 8],
  ['Bread slice (white)', '1 slice', 70, 2, 13, 1], ['Brown bread slice', '1 slice', 75, 3, 13, 1], ['Pav', '1 piece', 120, 4, 22, 2],
  ['Thepla', '1 piece', 130, 3, 17, 6], ['Bajra roti', '1 piece', 140, 4, 24, 3], ['Makki roti', '1 piece', 160, 3, 26, 5],
  // Rice
  ['Steamed rice', '1 bowl (150 g cooked)', 195, 4, 43, 0.4], ['Jeera rice', '1 bowl', 250, 4, 44, 6], ['Veg pulao', '1 bowl', 280, 5, 46, 8],
  ['Veg biryani', '1 plate', 450, 9, 68, 15], ['Chicken biryani', '1 plate', 550, 25, 65, 20], ['Mutton biryani', '1 plate', 620, 26, 64, 28],
  ['Egg biryani', '1 plate', 500, 18, 66, 18], ['Curd rice', '1 bowl', 250, 7, 38, 7], ['Lemon rice', '1 bowl', 280, 5, 45, 9],
  ['Khichdi', '1 bowl', 230, 9, 38, 5], ['Fried rice (veg)', '1 plate', 400, 8, 62, 13], ['Chicken fried rice', '1 plate', 520, 22, 64, 18],
  ['Rajma chawal', '1 plate', 480, 16, 82, 9], ['Chole chawal', '1 plate', 500, 15, 80, 13], ['Dal chawal', '1 plate', 420, 15, 75, 7],
  // Dal & curries
  ['Dal (toor/moong, home)', '1 bowl (200 ml)', 150, 9, 22, 3], ['Dal tadka', '1 bowl', 190, 9, 22, 7], ['Dal makhani', '1 bowl', 280, 10, 25, 16],
  ['Sambar', '1 bowl', 130, 6, 18, 4], ['Rasam', '1 bowl', 60, 2, 10, 1.5], ['Rajma curry', '1 bowl', 210, 11, 28, 6],
  ['Chole', '1 bowl', 240, 11, 32, 8], ['Kadhi pakora', '1 bowl', 220, 7, 18, 13], ['Paneer butter masala', '1 bowl', 380, 15, 14, 30],
  ['Palak paneer', '1 bowl', 280, 14, 10, 20], ['Shahi paneer', '1 bowl', 400, 14, 14, 32], ['Matar paneer', '1 bowl', 300, 13, 15, 21],
  ['Paneer bhurji', '1 bowl (150 g)', 320, 18, 8, 24], ['Aloo sabzi', '1 bowl', 180, 3, 26, 7], ['Aloo gobi', '1 bowl', 170, 4, 20, 9],
  ['Bhindi masala', '1 bowl', 150, 3, 14, 9], ['Mixed veg sabzi', '1 bowl', 140, 4, 15, 7], ['Baingan bharta', '1 bowl', 150, 3, 14, 9],
  ['Soya chunk curry', '1 bowl', 240, 20, 16, 10], ['Egg curry', '1 bowl (2 eggs)', 280, 14, 10, 20], ['Chicken curry', '1 bowl (150 g chicken)', 330, 30, 8, 19],
  ['Butter chicken', '1 bowl', 450, 30, 12, 32], ['Chicken tikka masala', '1 bowl', 420, 32, 12, 27], ['Mutton curry', '1 bowl', 450, 30, 8, 33],
  ['Fish curry', '1 bowl', 280, 25, 8, 16], ['Fish fry', '1 piece (100 g)', 240, 20, 6, 15],
  // Mess thalis
  ['Veg mess thali (full)', '1 thali', 750, 20, 110, 24], ['Non-veg mess thali', '1 thali', 900, 38, 105, 34], ['South Indian meals', '1 plate', 700, 18, 115, 18],
  // South Indian
  ['Idli', '1 piece', 40, 1.5, 8, 0.2], ['Plain dosa', '1 piece', 170, 4, 28, 5], ['Masala dosa', '1 piece', 330, 7, 46, 13],
  ['Rava dosa', '1 piece', 220, 4, 30, 9], ['Uttapam', '1 piece', 220, 6, 34, 7], ['Medu vada', '1 piece', 140, 4, 13, 8],
  ['Upma', '1 bowl', 250, 6, 36, 9], ['Pongal', '1 bowl', 300, 9, 40, 12], ['Coconut chutney', '2 tbsp', 70, 1, 3, 6],
  ['Appam', '1 piece', 120, 2, 22, 2], ['Pesarattu', '1 piece', 180, 9, 24, 5],
  // Breakfast / Maharashtrian / misc
  ['Poha', '1 plate', 270, 5, 45, 8], ['Sabudana khichdi', '1 plate', 400, 4, 60, 16], ['Misal pav', '1 plate (2 pav)', 500, 16, 66, 19],
  ['Vada pav', '1 piece', 290, 6, 40, 12], ['Pav bhaji', '1 plate (2 pav)', 480, 11, 64, 20], ['Dabeli', '1 piece', 270, 6, 40, 10],
  ['Besan chilla', '1 piece', 150, 7, 17, 6], ['Dhokla', '4 pieces', 160, 6, 24, 4], ['Thalipeeth', '1 piece', 220, 7, 30, 8],
  ['Omelette (2 eggs)', '1', 190, 13, 2, 15], ['Boiled egg', '1', 72, 6.3, 0.4, 4.8], ['Bread omelette', '1 (2 eggs, 2 slices)', 330, 17, 28, 17],
  ['Egg bhurji (2 eggs)', '1 serving', 220, 13, 4, 17], ['Cornflakes with milk', '1 bowl', 250, 8, 42, 5], ['Muesli with milk', '1 bowl', 330, 11, 50, 9],
  // Street food & snacks
  ['Samosa', '1 piece', 260, 4, 30, 14], ['Kachori', '1 piece', 190, 4, 20, 11], ['Pani puri', '6 pieces', 210, 4, 32, 7],
  ['Bhel puri', '1 plate', 280, 6, 44, 9], ['Sev puri', '1 plate (6)', 300, 6, 36, 15], ['Dahi puri', '1 plate (6)', 320, 8, 42, 13],
  ['Aloo tikki chaat', '1 plate', 350, 7, 48, 15], ['Pakoda / bhajji', '5 pieces', 280, 6, 24, 18], ['Bread pakoda', '1 piece', 250, 6, 28, 13],
  ['Momos (veg, steamed)', '6 pieces', 250, 7, 40, 6], ['Momos (chicken, steamed)', '6 pieces', 300, 16, 36, 9], ['Fried momos', '6 pieces', 400, 10, 44, 20],
  ['Spring roll', '1 piece', 160, 3, 18, 8], ['Veg Hakka noodles', '1 plate', 450, 10, 62, 17], ['Chicken noodles', '1 plate', 520, 22, 62, 19],
  ['Maggi (1 pack)', '70 g pack', 310, 7, 44, 12], ['Veg Manchurian (dry)', '1 plate', 350, 7, 36, 20], ['Chilli paneer', '1 plate', 400, 16, 20, 28],
  ['Chilli chicken', '1 plate', 420, 30, 18, 25], ['Chicken roll / kathi roll', '1 roll', 450, 24, 44, 19], ['Paneer roll', '1 roll', 420, 16, 44, 20],
  ['Egg roll', '1 roll', 380, 15, 42, 17], ['Shawarma (chicken)', '1 roll', 500, 28, 46, 22], ['Tandoori chicken', '2 pieces (leg)', 360, 40, 4, 20],
  ['Chicken tikka', '6 pieces', 300, 36, 6, 14], ['Paneer tikka', '6 pieces', 350, 18, 8, 26], ['Seekh kebab', '2 pieces', 280, 20, 4, 20],
  ['Chicken 65', '1 plate', 450, 32, 18, 28], ['Egg puff', '1 piece', 300, 8, 28, 17], ['Veg puff', '1 piece', 280, 5, 30, 15],
  ['Sandwich (veg, grilled)', '1', 300, 9, 38, 12], ['Cheese sandwich', '1', 350, 13, 34, 18], ['Corn chaat / bhutta', '1 cup / cob', 130, 4, 27, 2],
  // Fast food
  ['Veg burger', '1', 400, 10, 50, 17], ['Chicken burger', '1', 480, 22, 46, 22], ['Pizza slice (cheese)', '1 slice (medium)', 250, 11, 30, 10],
  ['Pizza (medium, whole)', '6 slices', 1500, 66, 180, 60], ['French fries', 'medium', 340, 4, 44, 16], ['Fried chicken', '1 piece', 300, 22, 10, 19],
  ['Pasta (white sauce)', '1 plate', 550, 16, 60, 26], ['Pasta (red sauce)', '1 plate', 420, 13, 66, 11],
  // Packaged snacks
  ['Biscuits (Parle-G type)', '4 biscuits', 110, 1.5, 19, 3], ['Marie biscuits', '4 biscuits', 90, 2, 16, 2], ['Cream biscuits', '4 biscuits', 200, 2, 28, 9],
  ['Potato chips', 'small pack (28 g)', 150, 2, 15, 9], ['Namkeen / bhujia', '30 g', 165, 4, 14, 11], ['Kurkure', 'small pack (30 g)', 160, 2, 17, 9],
  ['Chocolate bar (milk)', '40 g', 210, 3, 24, 12], ['Dairy Milk (small)', '13 g', 70, 1, 8, 4], ['Protein bar', '1 bar (60 g)', 230, 20, 22, 8],
  ['Peanut chikki', '1 piece (25 g)', 120, 4, 14, 6], ['Rusk', '2 pieces', 100, 3, 18, 2], ['Cake slice', '1 slice', 300, 4, 40, 14],
  ['Instant oats (flavoured)', '1 pack', 160, 5, 28, 3],
  // Sweets
  ['Gulab jamun', '1 piece', 150, 2, 22, 6], ['Rasgulla', '1 piece', 120, 2, 25, 1], ['Jalebi', '100 g', 380, 2, 60, 15],
  ['Kaju katli', '1 piece', 60, 1, 7, 3], ['Besan ladoo', '1 piece', 180, 3, 20, 10], ['Motichoor ladoo', '1 piece', 170, 2, 24, 8],
  ['Halwa (suji/gajar)', '1 bowl', 350, 5, 45, 17], ['Kheer', '1 bowl', 280, 8, 40, 9], ['Ice cream (vanilla)', '1 scoop (60 g)', 130, 2, 15, 7],
  ['Kulfi', '1 stick', 180, 4, 20, 9], ['Shrikhand', '1 bowl (100 g)', 250, 6, 35, 9],
  // Drinks
  ['Chai with milk & sugar', '1 cup', 90, 2, 14, 3], ['Coffee with milk & sugar', '1 cup', 100, 3, 14, 3.5], ['Cold coffee', '1 glass', 250, 7, 35, 9],
  ['Milk (full cream)', '1 glass (250 ml)', 155, 8, 12, 8], ['Toned milk', '1 glass (250 ml)', 125, 8, 12, 5], ['Sweet lassi', '1 glass', 250, 8, 38, 7],
  ['Buttermilk / chaas', '1 glass', 40, 2, 4, 1.5], ['Banana shake', '1 glass', 300, 9, 48, 8], ['Mango shake', '1 glass', 320, 8, 52, 9],
  ['Badam milk', '1 glass', 260, 9, 30, 11], ['Fresh lime soda (sweet)', '1 glass', 100, 0, 25, 0], ['Sugarcane juice', '1 glass', 180, 0, 45, 0],
  ['Coconut water', '1 coconut', 45, 2, 9, 0.5], ['Orange juice (fresh)', '1 glass', 110, 2, 26, 0.5], ['Cola / soft drink', '300 ml', 130, 0, 33, 0],
  ['Energy drink', '250 ml', 115, 0, 28, 0], ['Beer', '330 ml', 150, 1.5, 13, 0], ['Whey shake (water)', '1 scoop', 120, 24, 3, 1.5],
  // Fruits & nuts
  ['Banana', '1 medium', 105, 1.3, 27, 0.4], ['Apple', '1 medium', 95, 0.5, 25, 0.3], ['Mango', '1 medium', 200, 2.8, 50, 1.3],
  ['Orange', '1 medium', 60, 1.2, 15, 0.2], ['Papaya', '1 bowl', 60, 0.7, 15, 0.2], ['Grapes', '1 bowl (100 g)', 70, 0.7, 18, 0.2],
  ['Watermelon', '1 bowl (150 g)', 45, 1, 11, 0.2], ['Chikoo', '1 piece', 80, 0.4, 20, 1], ['Guava', '1 medium', 70, 2.6, 14, 1],
  ['Dates', '3 pieces', 70, 0.6, 18, 0], ['Almonds', '10 pieces', 70, 2.5, 2.5, 6], ['Cashews', '10 pieces', 90, 3, 5, 7],
  ['Peanuts (roasted)', '1 handful (30 g)', 170, 8, 5, 15], ['Roasted chana', '1 handful (30 g)', 110, 6, 17, 2], ['Makhana (roasted)', '1 cup (15 g)', 55, 1.5, 11, 0.5],
  ['Peanut butter', '1 tbsp (16 g)', 95, 4, 3, 8],
  // Dairy & protein
  ['Curd (bowl)', '1 bowl (150 g)', 90, 5, 7, 5], ['Paneer (raw)', '100 g', 265, 18, 3.5, 20], ['Greek yogurt', '100 g', 100, 9, 4, 5],
  ['Cheese slice', '1 slice', 62, 4, 1, 5], ['Butter', '1 tsp (5 g)', 36, 0, 0, 4], ['Ghee', '1 tsp (5 g)', 45, 0, 0, 5],
  ['Chicken breast (cooked)', '100 g', 165, 31, 0, 3.6], ['Grilled chicken', '150 g', 250, 45, 0, 7], ['Soya chunks (cooked)', '1 bowl (50 g dry)', 175, 26, 17, 0.3],
  ['Sprouts salad', '1 bowl', 120, 9, 18, 1], ['Raita', '1 bowl', 100, 4, 8, 5], ['Salad (green)', '1 bowl', 40, 2, 8, 0.3],
];
