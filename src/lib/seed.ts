import { collection, getDocs, addDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, auth } from './firebase';
import { SAMPLE_PRODUCTS } from '../constants';

export async function seedProducts() {
  const productsPath = 'products';
  try {
    const productsRef = collection(db, productsPath);
    const snapshot = await getDocs(productsRef);
    
    if (snapshot && snapshot.empty) {
      if (!auth.currentUser) {
        console.log('Seeding skipped: No authenticated user.');
        return;
      }

      console.log('Seeding products...');
      
      const categories = [
        { name: 'Vegetables', items: ['Tomato', 'Potato', 'Onion', 'Carrot', 'Spinach', 'Cabbage', 'Cauliflower', 'Peas', 'Lady Finger', 'Brinjal', 'Cucumber', 'Radish', 'Ginger', 'Garlic', 'Chilli', 'Lemon', 'Capsicum', 'Beans', 'Pumpkin', 'Bottle Gourd', 'Bitter Gourd', 'Sweet Potato', 'Corn', 'Beetroot', 'Mushroom', 'Broccoli', 'Lettuce', 'Celery', 'Asparagus', 'Zucchini'] },
        { name: 'Fruits', items: ['Apple', 'Banana', 'Mango', 'Orange', 'Grapes', 'Pomegranate', 'Papaya', 'Watermelon', 'Pineapple', 'Guava', 'Kiwi', 'Strawberry', 'Blueberry', 'Pear', 'Peach', 'Plum', 'Cherry', 'Apricot', 'Dragon Fruit', 'Avocado', 'Coconut', 'Custard Apple', 'Litchi', 'Muskmelon', 'Sapota', 'Jackfruit', 'Blackberry', 'Raspberry', 'Fig', 'Date'] },
        { name: 'Combos', items: ['Daily Veggie Mix', 'Fruit Basket', 'Salad Kit', 'Smoothie Pack', 'Soup Mix', 'Stir Fry Kit', 'Breakfast Combo', 'Detox Pack', 'Immunity Booster', 'Exotic Mix', 'Organic Basket', 'Seasonal Special', 'Family Pack', 'Mini Combo', 'Party Pack', 'Healthy Snacks', 'Juice Pack', 'Wellness Kit', 'Kitchen Essentials', 'Curry Pack', 'Italian Mix', 'Mexican Kit', 'Asian Stir Fry', 'Green Goodness', 'Red Vitality', 'Yellow Energy', 'Purple Power', 'Rainbow Mix', 'Garden Fresh', 'Farm Special'] },
        { name: 'Exotic', items: ['Kale', 'Zucchini Yellow', 'Cherry Tomatoes', 'Red Cabbage', 'Baby Corn', 'Button Mushroom', 'Asparagus White', 'Bok Choy', 'Brussels Sprouts', 'Artichoke', 'Leek', 'Parsley', 'Basil', 'Thyme', 'Rosemary', 'Oregano', 'Avocado Hass', 'Dragon Fruit Red', 'Kiwi Gold', 'Passion Fruit', 'Mangosteen', 'Rambutan', 'Durian', 'Pomelo', 'Star Fruit', 'Persimmon', 'Quince', 'Medlar', 'Elderberry', 'Mulberry'] }
      ];

      const imageMapping: Record<string, string> = {
        'Tomato': 'https://www.gramhat.in/img/tamatar.png',
        'Potato': 'https://www.gramhat.in/img/new_potato.jpg',
        'Onion': 'https://www.gramhat.in/img/pyaz.png',
        'Carrot': 'https://www.gramhat.in/img/gajar.jpg',
        'Spinach': 'https://www.gramhat.in/img/palak.jpg',
        'Cabbage': 'https://www.gramhat.in/img/patta.jpg',
        'Cauliflower': 'https://www.gramhat.in/img/gobhi.png',
        'Garlic': 'https://www.gramhat.in/img/garlic.png',
        'Chilli': 'https://www.gramhat.in/img/teekhi-mirch.jpg',
        'Lemon': 'https://www.gramhat.in/img/lemon.jpg',
        'Capsicum': 'https://www.gramhat.in/img/shimla.jpg',
        'Pumpkin': 'https://www.gramhat.in/img/kaddu.jpg',
        'Bottle Gourd': 'https://www.gramhat.in/img/lauki.jpg',
        'Beetroot': 'https://www.gramhat.in/img/beetroot.jpg',
        'Broccoli': 'https://www.gramhat.in/img/Broccoli.jpg',
        'Apple': 'https://www.gramhat.in/img/Appleshimlawashington-20200815-133621.jpg',
        'Banana': 'https://www.gramhat.in/img/banana.jpg',
        'Grapes': 'https://www.gramhat.in/img/grapes.jpg',
        'Pomegranate': 'https://www.gramhat.in/img/anar.jpg',
        'Papaya': 'https://www.gramhat.in/img/papaya.jpg',
        'Watermelon': 'https://www.gramhat.in/img/watermelon.jpg',
        'Pineapple': 'https://www.gramhat.in/img/pineapple.jpg',
        'Kiwi': 'https://www.gramhat.in/img/Kiwi-fruit.jpg',
        'Dragon Fruit': 'https://www.gramhat.in/img/dragonfruit.jpg',
        'Muskmelon': 'https://www.gramhat.in/img/kundan-kharbuja.jpg',
        'Corn': 'https://www.gramhat.in/img/92-923502_fresh-frozen-sweet-corn-hd-png-download.png',
        'Mushroom': 'https://www.gramhat.in/img/mushroom.jpg',
        'Baby Corn': 'https://www.gramhat.in/img/baby_corn.jpg',
        'Zucchini': 'https://www.gramhat.in/img/gilki.png',
      };

      for (const cat of categories) {
        for (let i = 0; i < cat.items.length; i++) {
          const name = cat.items[i];
          const price = Math.floor(Math.random() * 200) + 20;
          const discountPrice = Math.floor(price * 0.8);
          
          const imageUrl = imageMapping[name] || `https://picsum.photos/seed/${name.replace(/\s+/g, '')}/400/400`;
          
          await addDoc(productsRef, {
            name: `${name} (Fresh)`,
            description: `High quality fresh ${name.toLowerCase()} sourced directly from local farms. Packed with nutrients and flavor.`,
            price,
            discountPrice,
            category: cat.name,
            unit: cat.name === 'Combos' ? 'pack' : (cat.name === 'Exotic' ? 'piece' : 'kg'),
            stock: Math.floor(Math.random() * 100) + 10,
            images: [imageUrl],
            isBestSeller: Math.random() > 0.8,
            isFeatured: Math.random() > 0.8,
            rating: (Math.random() * 1.5 + 3.5).toFixed(1),
            reviewsCount: Math.floor(Math.random() * 200),
            createdAt: new Date().toISOString()
          }).catch(err => {
            if (err.message.includes('insufficient permissions')) {
              console.log('Seeding skipped: User does not have admin permissions.');
              return;
            }
            handleFirestoreError(err, OperationType.CREATE, productsPath);
          });
        }
      }
      console.log('Seeding complete!');
    }
  } catch (error) {
    if (error instanceof Error && !error.message.includes('insufficient permissions')) {
      console.error("Seeding error:", error);
    }
  }
}
