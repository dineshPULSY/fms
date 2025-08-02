const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const User = require('./models/User');
const Farm = require('./models/Farm');
const Inventory = require('./models/Inventory');

// Helper functions
const getRandomDate = (start, end) => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

const getRandomNumber = (min, max) => Math.random() * (max - min) + min;

const getRandomElement = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Comprehensive inventory data for Malaysian rice farming
const inventoryData = {
  seeds: [
    { name: 'MR220 Seeds', description: 'High-yield rice variety suitable for Malaysian climate', unit: 'kg', cost: [8, 12] },
    { name: 'MR219 Seeds', description: 'Premium quality rice seeds with good disease resistance', unit: 'kg', cost: [10, 15] },
    { name: 'MR263 Seeds', description: 'Early maturing rice variety', unit: 'kg', cost: [9, 13] },
    { name: 'MR284 Seeds', description: 'High-quality aromatic rice seeds', unit: 'kg', cost: [12, 18] },
    { name: 'Bario Rice Seeds', description: 'Premium organic rice variety from Sarawak', unit: 'kg', cost: [25, 35] },
    { name: 'Fragrant Rice Seeds', description: 'Aromatic rice variety for premium market', unit: 'kg', cost: [15, 22] }
  ],
  fertilizers: [
    { name: 'NPK 15-15-15', description: 'Balanced compound fertilizer for rice', unit: 'kg', cost: [80, 120] },
    { name: 'Urea (46-0-0)', description: 'Nitrogen fertilizer for top dressing', unit: 'kg', cost: [60, 90] },
    { name: 'TSP (Triple Super Phosphate)', description: 'Phosphorus fertilizer for root development', unit: 'kg', cost: [70, 100] },
    { name: 'MOP (Muriate of Potash)', description: 'Potassium fertilizer for grain filling', unit: 'kg', cost: [85, 125] },
    { name: 'Compound Fertilizer 12-12-17', description: 'Specialized rice fertilizer blend', unit: 'kg', cost: [90, 130] },
    { name: 'Organic Compost', description: 'Natural organic fertilizer', unit: 'kg', cost: [15, 25] },
    { name: 'Rock Phosphate', description: 'Slow-release phosphorus fertilizer', unit: 'kg', cost: [45, 65] }
  ],
  pesticides: [
    { name: 'Imidacloprid 200SL', description: 'Systemic insecticide for brown planthopper', unit: 'L', cost: [120, 180] },
    { name: 'Glyphosate 480SL', description: 'Non-selective herbicide for weed control', unit: 'L', cost: [80, 120] },
    { name: 'Chlorpyrifos 480EC', description: 'Broad-spectrum insecticide', unit: 'L', cost: [100, 150] },
    { name: 'Deltamethrin 25EC', description: 'Pyrethroid insecticide for stem borer', unit: 'L', cost: [150, 220] },
    { name: 'Propanil 360EC', description: 'Selective herbicide for rice', unit: 'L', cost: [90, 130] },
    { name: 'Tricyclazole 75WP', description: 'Fungicide for rice blast disease', unit: 'kg', cost: [200, 300] },
    { name: 'Butachlor 600EC', description: 'Pre-emergence herbicide', unit: 'L', cost: [85, 125] }
  ],
  tools: [
    { name: 'Hand Sprayer (16L)', description: 'Manual knapsack sprayer for pesticide application', unit: 'units', cost: [150, 250] },
    { name: 'Rice Transplanter', description: 'Manual rice transplanting tool', unit: 'units', cost: [80, 120] },
    { name: 'Sickle', description: 'Traditional rice harvesting tool', unit: 'units', cost: [25, 40] },
    { name: 'Hoe', description: 'Land preparation and weeding tool', unit: 'units', cost: [30, 50] },
    { name: 'Rake', description: 'Field leveling and debris removal', unit: 'units', cost: [35, 55] },
    { name: 'Water Pump (2 inch)', description: 'Irrigation water pump', unit: 'units', cost: [800, 1200] },
    { name: 'Measuring Tape (50m)', description: 'Field measurement tool', unit: 'units', cost: [40, 60] }
  ],
  machinery: [
    { name: 'Hand Tractor (8HP)', description: 'Small tractor for land preparation', unit: 'units', cost: [8000, 12000] },
    { name: 'Rice Harvester', description: 'Mechanical rice harvesting machine', unit: 'units', cost: [25000, 35000] },
    { name: 'Thresher Machine', description: 'Rice grain separation machine', unit: 'units', cost: [3000, 5000] },
    { name: 'Rotary Tiller', description: 'Soil cultivation attachment', unit: 'units', cost: [2000, 3000] },
    { name: 'Seed Drill', description: 'Precision seeding equipment', unit: 'units', cost: [1500, 2500] },
    { name: 'Rice Mill (Small)', description: 'Grain processing equipment', unit: 'units', cost: [15000, 25000] }
  ],
  fuel: [
    { name: 'Diesel', description: 'Fuel for tractors and machinery', unit: 'L', cost: [2.8, 3.2] },
    { name: 'Petrol', description: 'Fuel for small engines and pumps', unit: 'L', cost: [3.0, 3.5] },
    { name: 'Engine Oil (SAE 40)', description: 'Lubricant for farm machinery', unit: 'L', cost: [15, 25] },
    { name: 'Hydraulic Oil', description: 'Hydraulic system fluid', unit: 'L', cost: [20, 30] }
  ],
  other: [
    { name: 'Plastic Mulch Sheets', description: 'Weed control and moisture retention', unit: 'rolls', cost: [80, 120] },
    { name: 'Irrigation Pipes (4 inch)', description: 'PVC pipes for water distribution', unit: 'm', cost: [8, 12] },
    { name: 'Storage Bags (50kg)', description: 'Woven polypropylene bags for grain storage', unit: 'pieces', cost: [3, 5] },
    { name: 'Bamboo Stakes', description: 'Support stakes for field marking', unit: 'pieces', cost: [2, 4] },
    { name: 'Nylon Rope', description: 'General purpose rope for farm use', unit: 'm', cost: [1, 2] },
    { name: 'Tarpaulin Sheets', description: 'Waterproof covers for grain drying', unit: 'pieces', cost: [50, 80] },
    { name: 'pH Test Kit', description: 'Soil and water pH testing kit', unit: 'sets', cost: [40, 60] },
    { name: 'Weighing Scale (100kg)', description: 'Digital scale for harvest weighing', unit: 'units', cost: [200, 300] }
  ]
};

// Malaysian suppliers
const suppliers = [
  { name: 'Agro Supply Sdn Bhd', contact: '+603-7956-1234', email: 'sales@agrosupply.com.my' },
  { name: 'Farm Equipment Malaysia', contact: '+604-2234-5678', email: 'info@farmequipment.my' },
  { name: 'Rice Tech Solutions', contact: '+605-3345-6789', email: 'support@ricetech.com.my' },
  { name: 'Malaysian Fertilizer Co', contact: '+606-4456-7890', email: 'orders@malfertilizer.my' },
  { name: 'Pesticide Distributors M', contact: '+607-5567-8901', email: 'sales@pestdist.com.my' },
  { name: 'Kedah Agricultural Supply', contact: '+604-7678-9012', email: 'kedah@agrisupply.my' },
  { name: 'Selangor Farm Store', contact: '+603-8789-0123', email: 'selangor@farmstore.my' }
];

const seedInventory = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/farm-management');
    console.log('Connected to MongoDB');

    // Find demo user and farms
    const demoUser = await User.findOne({ username: 'demo' });
    if (!demoUser) {
      console.log('Demo user not found. Please run the basic seed script first.');
      return;
    }

    const farms = await Farm.find({ owner: demoUser._id });
    if (farms.length === 0) {
      console.log('No farms found. Please run the basic seed script first.');
      return;
    }

    console.log(`Found ${farms.length} farms for inventory seeding`);

    // Clear existing inventory
    await Inventory.deleteMany({ farm: { $in: farms.map(f => f._id) } });
    console.log('Cleared existing inventory');

    let totalItems = 0;

    // Create inventory for each farm
    for (const farm of farms) {
      console.log(`\nCreating inventory for ${farm.name}...`);
      
      for (const [category, items] of Object.entries(inventoryData)) {
        for (const item of items) {
          const currentStock = category === 'machinery' ? 
            Math.floor(getRandomNumber(1, 3)) : // 1-2 units for machinery
            category === 'tools' ? 
            Math.floor(getRandomNumber(2, 8)) : // 2-7 units for tools
            category === 'fuel' ? 
            Math.floor(getRandomNumber(100, 500)) : // 100-500L for fuel
            Math.floor(getRandomNumber(50, 300)); // 50-300 for others

          const unitCost = getRandomNumber(item.cost[0], item.cost[1]);
          const supplier = getRandomElement(suppliers);
          
          // Generate batch number for items that need it
          const batchNumber = ['seeds', 'fertilizers', 'pesticides'].includes(category) ? 
            `BATCH-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}` : null;

          // Set expiry date for perishable items
          const expiryDate = ['seeds', 'fertilizers', 'pesticides'].includes(category) ? 
            new Date(Date.now() + (365 + Math.floor(Math.random() * 365)) * 24 * 60 * 60 * 1000) : null;

          // Generate transaction history
          const transactions = [];
          const numTransactions = Math.floor(getRandomNumber(2, 6));
          
          for (let t = 0; t < numTransactions; t++) {
            const transactionDate = getRandomDate(new Date(2024, 0, 1), new Date());
            const transactionType = getRandomElement(['purchase', 'usage', 'adjustment']);
            const quantity = transactionType === 'purchase' ? 
              Math.floor(getRandomNumber(currentStock * 0.3, currentStock * 0.8)) :
              Math.floor(getRandomNumber(5, currentStock * 0.3));

            transactions.push({
              type: transactionType,
              quantity: quantity,
              date: transactionDate,
              reference: transactionType === 'purchase' ? 
                `PO-${Math.floor(Math.random() * 10000)}` : 
                `USE-${Math.floor(Math.random() * 10000)}`,
              notes: transactionType === 'purchase' ? 
                `Purchased ${item.name} from ${supplier.name}` :
                `Used for ${category} operations`
            });
          }

          const inventory = new Inventory({
            farm: farm._id,
            category: category,
            name: item.name,
            description: item.description,
            currentStock: currentStock,
            unit: item.unit,
            minimumStock: Math.floor(currentStock * 0.2),
            maximumStock: Math.floor(currentStock * 2.5),
            unitCost: Math.round(unitCost * 100) / 100,
            supplier: supplier,
            location: `${farm.name} - Warehouse ${category.charAt(0).toUpperCase()}`,
            expiryDate: expiryDate,
            batchNumber: batchNumber,
            transactions: transactions
          });

          await inventory.save();
          totalItems++;
          console.log(`  ✓ ${item.name} - ${currentStock} ${item.unit}`);
        }
      }
    }

    console.log('\n=== INVENTORY SEEDING COMPLETED ===');
    console.log(`Total inventory items created: ${totalItems}`);
    console.log(`Items per farm: ${Math.floor(totalItems / farms.length)}`);
    console.log('\nInventory categories populated:');
    console.log('- Seeds: Rice varieties (MR220, MR219, MR263, etc.)');
    console.log('- Fertilizers: NPK, Urea, TSP, Organic compost');
    console.log('- Pesticides: Insecticides, herbicides, fungicides');
    console.log('- Tools: Sprayers, sickles, hoes, water pumps');
    console.log('- Machinery: Tractors, harvesters, threshers');
    console.log('- Fuel: Diesel, petrol, engine oil');
    console.log('- Other: Plastic sheets, pipes, storage bags, scales');
    console.log('\nFeatures included:');
    console.log('- Stock levels with min/max thresholds');
    console.log('- Supplier information');
    console.log('- Batch numbers and expiry dates');
    console.log('- Transaction history');
    console.log('- Realistic Malaysian pricing');

  } catch (error) {
    console.error('Error seeding inventory:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
};

// Run the seed function
seedInventory();