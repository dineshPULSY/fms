const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('./models/User');
const Farm = require('./models/Farm');
const Field = require('./models/Field');
const Crop = require('./models/Crop');
const Task = require('./models/Task');
const Inventory = require('./models/Inventory');

// Malaysian rice varieties
const riceVarieties = [
  'MR220', 'MR219', 'MR263', 'MR284', 'MR297',
  'Bario', 'Fragrant Rice', 'Basmati', 'Jasmine Rice'
];

// Malaysian states and locations for rice farming
const malaysianLocations = [
  { state: 'Kedah', city: 'Alor Setar', lat: 6.1248, lng: 100.3678 },
  { state: 'Perlis', city: 'Kangar', lat: 6.4414, lng: 100.1986 },
  { state: 'Perak', city: 'Teluk Intan', lat: 4.0275, lng: 101.0213 },
  { state: 'Selangor', city: 'Sekinchan', lat: 3.5026, lng: 101.1075 },
  { state: 'Kelantan', city: 'Kota Bharu', lat: 6.1254, lng: 102.2386 },
  { state: 'Terengganu', city: 'Kuala Terengganu', lat: 5.3302, lng: 103.1408 },
  { state: 'Sabah', city: 'Kota Kinabalu', lat: 5.9804, lng: 116.0735 }
];

// Helper function to get random date within range
const getRandomDate = (start, end) => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

// Helper function to get random element from array
const getRandomElement = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Helper function to get random number within range
const getRandomNumber = (min, max) => Math.random() * (max - min) + min;

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/farm-management');
    console.log('Connected to MongoDB');

    // Clear existing demo data
    await User.deleteOne({ username: 'demo' });
    console.log('Cleared existing demo user');

    // Create demo user with correct credentials (demo/demo)
    const demoUser = new User({
      username: 'demo',
      email: 'demo@farmmanagement.com',
      password: 'demo123',
      firstName: 'Demo',
      lastName: 'User',
      role: 'farmer',
      phone: '+60123456789',
      address: {
        street: '123 Rice Paddy Lane',
        city: 'Alor Setar',
        state: 'Kedah',
        zipCode: '05000',
        country: 'Malaysia'
      },
      preferences: {
        language: 'en',
        timezone: 'Asia/Kuala_Lumpur',
        emailNotifications: true,
        smsNotifications: true,
        weatherAlerts: true,
        taskReminders: true,
        harvestAlerts: true,
        systemUpdates: false
      }
    });

    await demoUser.save();
    console.log('Demo user created');

    // Create 7 farms
    const farms = [];
    for (let i = 0; i < 7; i++) {
      const location = malaysianLocations[i];
      const farm = new Farm({
        name: `${location.state} Rice Farm ${i + 1}`,
        owner: demoUser._id,
        location: {
          address: `${location.city}, ${location.state}, Malaysia`,
          coordinates: {
            latitude: location.lat + (Math.random() - 0.5) * 0.1,
            longitude: location.lng + (Math.random() - 0.5) * 0.1
          },
          region: location.state,
          climate: 'tropical'
        },
        totalArea: getRandomNumber(50, 200),
        soilType: getRandomElement(['clay', 'loam', 'silt']),
        waterSource: getRandomElement(['river', 'irrigation', 'mixed']),
        establishedDate: getRandomDate(new Date(2015, 0, 1), new Date(2020, 11, 31)),
        description: `Premium rice paddy farm located in ${location.state}, specializing in high-quality rice production with modern farming techniques.`,
        certifications: [{
          name: 'Organic Certification',
          issuedBy: 'Malaysian Organic Scheme',
          issuedDate: new Date(2022, 0, 1),
          expiryDate: new Date(2025, 0, 1),
          certificateNumber: `MOS-${1000 + i}`
        }]
      });
      
      await farm.save();
      farms.push(farm);
      console.log(`Farm ${i + 1} created: ${farm.name}`);
    }

    // Create fields for each farm (3-4 fields per farm)
    const fields = [];
    for (const farm of farms) {
      const numFields = Math.floor(Math.random() * 2) + 3; // 3-4 fields
      
      for (let j = 0; j < numFields; j++) {
        const fieldArea = getRandomNumber(5, 25);
        const field = new Field({
          name: `Field ${String.fromCharCode(65 + j)}`, // Field A, B, C, D
          farm: farm._id,
          area: fieldArea,
          boundaries: [
            { latitude: farm.location.coordinates.latitude + 0.001, longitude: farm.location.coordinates.longitude + 0.001 },
            { latitude: farm.location.coordinates.latitude + 0.002, longitude: farm.location.coordinates.longitude + 0.001 },
            { latitude: farm.location.coordinates.latitude + 0.002, longitude: farm.location.coordinates.longitude + 0.002 },
            { latitude: farm.location.coordinates.latitude + 0.001, longitude: farm.location.coordinates.longitude + 0.002 }
          ],
          soilCondition: {
            pH: getRandomNumber(5.5, 7.5),
            nitrogen: getRandomNumber(20, 80),
            phosphorus: getRandomNumber(10, 50),
            potassium: getRandomNumber(100, 300),
            organicMatter: getRandomNumber(2, 6),
            lastTested: getRandomDate(new Date(2024, 0, 1), new Date())
          },
          drainageSystem: getRandomElement(['good', 'moderate']),
          currentCrop: getRandomElement(riceVarieties),
          soilType: farm.soilType,
          irrigationType: 'flood irrigation',
          plantingDate: getRandomDate(new Date(2024, 0, 1), new Date(2024, 6, 31)),
          expectedHarvestDate: getRandomDate(new Date(2024, 8, 1), new Date(2024, 11, 31)),
          status: getRandomElement(['active', 'preparation', 'harvested'])
        });
        
        await field.save();
        fields.push(field);
        console.log(`  Field ${field.name} created for ${farm.name}`);
      }
    }

    // Create crops for each field
    const crops = [];
    for (const field of fields) {
      // Create 1-2 crop cycles per field
      const numCrops = Math.floor(Math.random() * 2) + 1;
      
      for (let k = 0; k < numCrops; k++) {
        const plantingDate = getRandomDate(new Date(2024, 0, 1), new Date(2024, 8, 31));
        const expectedHarvestDate = new Date(plantingDate);
        expectedHarvestDate.setMonth(expectedHarvestDate.getMonth() + 4); // 4 months growing cycle
        
        const isHarvested = expectedHarvestDate < new Date();
        const actualHarvestDate = isHarvested ? getRandomDate(expectedHarvestDate, new Date()) : null;
        
        const expectedYield = getRandomNumber(4, 8); // tons per hectare
        const actualYield = isHarvested ? expectedYield * getRandomNumber(0.8, 1.2) : null;
        
        const varietyName = getRandomElement(riceVarieties);
        
        // Create fertilizer and pesticide data separately to avoid any casting issues
        const fertilizerData = [
          {
            name: 'NPK 15-15-15',
            type: 'compound',
            quantity: Math.round(getRandomNumber(200, 400)),
            unit: 'kg',
            applicationDate: new Date(plantingDate.getTime() + 14 * 24 * 60 * 60 * 1000),
            cost: Math.round(getRandomNumber(300, 600))
          },
          {
            name: 'Urea',
            type: 'nitrogen',
            quantity: Math.round(getRandomNumber(100, 200)),
            unit: 'kg',
            applicationDate: new Date(plantingDate.getTime() + 45 * 24 * 60 * 60 * 1000),
            cost: Math.round(getRandomNumber(150, 300))
          }
        ];

        const pesticideData = [
          {
            name: 'Imidacloprid',
            type: 'insecticide',
            quantity: Math.round(getRandomNumber(1, 3) * 100) / 100, // Round to 2 decimal places
            unit: 'L',
            applicationDate: new Date(plantingDate.getTime() + 30 * 24 * 60 * 60 * 1000),
            targetPest: 'Brown planthopper',
            cost: Math.round(getRandomNumber(80, 150))
          }
        ];

        const irrigationData = [
          {
            date: plantingDate,
            duration: 24,
            waterAmount: Math.round(field.area * 1000),
            method: 'flood'
          }
        ];

        const crop = new Crop({
          field: field._id,
          variety: varietyName,
          plantingDate: plantingDate,
          expectedHarvestDate: expectedHarvestDate,
          actualHarvestDate: actualHarvestDate,
          growthStage: isHarvested ? 'harvested' : getRandomElement(['tillering', 'stem_elongation', 'panicle_initiation', 'heading', 'flowering', 'grain_filling']),
          seedSource: 'MARDI Research Center',
          seedQuantity: Math.round(getRandomNumber(150, 250)),
          yieldData: {
            expectedYield: Math.round(expectedYield * 100) / 100,
            actualYield: actualYield ? Math.round(actualYield * 100) / 100 : null,
            quality: isHarvested ? getRandomElement(['premium', 'grade_a', 'grade_b']) : null,
            moistureContent: isHarvested ? Math.round(getRandomNumber(12, 16) * 100) / 100 : null,
            brokenGrains: isHarvested ? Math.round(getRandomNumber(2, 8) * 100) / 100 : null
          },
          expenses: {
            seeds: Math.round(getRandomNumber(500, 1000)),
            fertilizers: Math.round(getRandomNumber(800, 1500)),
            pesticides: Math.round(getRandomNumber(200, 500)),
            labor: Math.round(getRandomNumber(1000, 2000)),
            machinery: Math.round(getRandomNumber(300, 800)),
            irrigation: Math.round(getRandomNumber(200, 400)),
            other: Math.round(getRandomNumber(100, 300))
          },
          revenue: isHarvested ? Math.round(actualYield * field.area * 1700) : null,
          notes: `${varietyName} variety planted in ${field.name} with expected yield of ${expectedYield} tons/ha`
        });

        await crop.save();
        
        // Add fertilizers and pesticides after the crop is saved
        crop.fertilizers = [
          {
            name: 'NPK 15-15-15',
            type: 'compound',
            quantity: Math.round(getRandomNumber(200, 400)),
            unit: 'kg',
            applicationDate: new Date(plantingDate.getTime() + 14 * 24 * 60 * 60 * 1000),
            cost: Math.round(getRandomNumber(300, 600))
          },
          {
            name: 'Urea',
            type: 'nitrogen',
            quantity: Math.round(getRandomNumber(100, 200)),
            unit: 'kg',
            applicationDate: new Date(plantingDate.getTime() + 45 * 24 * 60 * 60 * 1000),
            cost: Math.round(getRandomNumber(150, 300))
          }
        ];

        crop.pesticides = [
          {
            name: 'Imidacloprid',
            type: 'insecticide',
            quantity: Math.round(getRandomNumber(1, 3) * 100) / 100,
            unit: 'L',
            applicationDate: new Date(plantingDate.getTime() + 30 * 24 * 60 * 60 * 1000),
            targetPest: 'Brown planthopper',
            cost: Math.round(getRandomNumber(80, 150))
          }
        ];

        crop.irrigation = [
          {
            date: plantingDate,
            duration: 24,
            waterAmount: Math.round(field.area * 1000),
            method: 'flood'
          }
        ];

        await crop.save();
        crops.push(crop);
        console.log(`    Crop ${crop.variety} created for ${field.name}`);
      }
    }

    // Create tasks for farms
    const taskTypes = ['planting', 'fertilizing', 'irrigation', 'pest_control', 'harvesting', 'maintenance', 'monitoring'];
    const taskTitles = {
      planting: ['Prepare seedbed', 'Transplant seedlings', 'Direct seeding'],
      fertilizing: ['Apply base fertilizer', 'Top dress with urea', 'Apply compound fertilizer'],
      irrigation: ['Flood field', 'Drain field', 'Maintain water level'],
      pest_control: ['Spray insecticide', 'Apply herbicide', 'Monitor pest levels'],
      harvesting: ['Harvest rice', 'Dry grains', 'Store harvest'],
      maintenance: ['Repair bunds', 'Clean irrigation channels', 'Service machinery'],
      monitoring: ['Check crop growth', 'Monitor water quality', 'Assess soil condition']
    };

    for (const farm of farms) {
      const farmFields = fields.filter(f => f.farm.toString() === farm._id.toString());
      
      // Create 15-25 tasks per farm
      const numTasks = Math.floor(Math.random() * 11) + 15;
      
      for (let t = 0; t < numTasks; t++) {
        const taskType = getRandomElement(taskTypes);
        const taskTitle = getRandomElement(taskTitles[taskType]);
        const field = getRandomElement(farmFields);
        const fieldCrops = crops.filter(c => c.field.toString() === field._id.toString());
        
        const dueDate = getRandomDate(new Date(2024, 0, 1), new Date(2024, 11, 31));
        const isCompleted = dueDate < new Date() && Math.random() > 0.3;
        
        const task = new Task({
          title: taskTitle,
          description: `${taskTitle} for ${field.name} - ${taskType} activity`,
          type: taskType,
          priority: getRandomElement(['low', 'medium', 'high']),
          status: isCompleted ? 'completed' : getRandomElement(['pending', 'in_progress']),
          assignedTo: demoUser._id,
          farm: farm._id,
          field: field._id,
          crop: fieldCrops.length > 0 ? getRandomElement(fieldCrops)._id : null,
          dueDate: dueDate,
          completedDate: isCompleted ? getRandomDate(dueDate, new Date()) : null,
          estimatedDuration: getRandomNumber(2, 8),
          actualDuration: isCompleted ? getRandomNumber(2, 10) : null,
          resources: [
            {
              name: taskType === 'fertilizing' ? 'NPK Fertilizer' : taskType === 'pest_control' ? 'Pesticide' : 'Labor',
              quantity: getRandomNumber(1, 5),
              unit: taskType === 'fertilizing' ? 'bags' : taskType === 'pest_control' ? 'L' : 'hours'
            }
          ],
          cost: getRandomNumber(100, 800),
          notes: `Task for ${field.name} in ${farm.name}`
        });
        
        await task.save();
        console.log(`      Task created: ${task.title}`);
      }
    }

    // Create inventory items for each farm
    const inventoryCategories = {
      seeds: ['MR220 Seeds', 'MR219 Seeds', 'MR263 Seeds', 'Bario Seeds'],
      fertilizers: ['NPK 15-15-15', 'Urea', 'TSP', 'Compound Fertilizer'],
      pesticides: ['Imidacloprid', 'Glyphosate', 'Chlorpyrifos', 'Deltamethrin'],
      tools: ['Hand Tractor', 'Sprayer', 'Harvester', 'Thresher'],
      fuel: ['Diesel', 'Petrol'],
      other: ['Plastic Sheets', 'Irrigation Pipes', 'Storage Bags']
    };

    for (const farm of farms) {
      for (const [category, items] of Object.entries(inventoryCategories)) {
        for (const item of items) {
          const currentStock = getRandomNumber(10, 500);
          const unitCost = category === 'seeds' ? getRandomNumber(5, 15) :
                          category === 'fertilizers' ? getRandomNumber(50, 150) :
                          category === 'pesticides' ? getRandomNumber(80, 300) :
                          category === 'tools' ? getRandomNumber(5000, 50000) :
                          category === 'fuel' ? getRandomNumber(2, 4) :
                          getRandomNumber(10, 100);

          const inventory = new Inventory({
            farm: farm._id,
            category: category,
            name: item,
            description: `${item} for rice farming operations`,
            currentStock: currentStock,
            unit: category === 'seeds' ? 'kg' :
                  category === 'fertilizers' ? 'kg' :
                  category === 'pesticides' ? 'L' :
                  category === 'tools' ? 'units' :
                  category === 'fuel' ? 'L' : 'units',
            minimumStock: Math.floor(currentStock * 0.2),
            maximumStock: Math.floor(currentStock * 2),
            unitCost: unitCost,
            supplier: {
              name: `${item} Supplier Sdn Bhd`,
              contact: '+60123456789',
              email: `supplier@${item.toLowerCase().replace(/\s+/g, '')}.com`
            },
            location: `Warehouse ${farm.name}`,
            expiryDate: category === 'pesticides' || category === 'fertilizers' ? 
                       new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) : null,
            transactions: [
              {
                type: 'purchase',
                quantity: currentStock,
                date: getRandomDate(new Date(2024, 0, 1), new Date()),
                reference: `PO-${Math.floor(Math.random() * 10000)}`,
                notes: `Initial stock purchase`
              }
            ]
          });
          
          await inventory.save();
        }
      }
      console.log(`    Inventory items created for ${farm.name}`);
    }

    console.log('\n=== DEMO DATA CREATION COMPLETED ===');
    console.log('Demo User Credentials:');
    console.log('Username: demo');
    console.log('Password: demo');
    console.log('Email: demo@farmmanagement.com');
    console.log('\nData Created:');
    console.log(`- 1 Demo User`);
    console.log(`- ${farms.length} Farms across Malaysia`);
    console.log(`- ${fields.length} Fields`);
    console.log(`- ${crops.length} Rice Crop Records`);
    console.log(`- Multiple Tasks per Farm`);
    console.log(`- Complete Inventory for each Farm`);
    console.log('\nFarms created in:');
    farms.forEach((farm, index) => {
      console.log(`  ${index + 1}. ${farm.name} - ${farm.location.region}`);
    });

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
};

// Run the seed function
seedDatabase();