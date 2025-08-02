const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const User = require('./models/User');
const Farm = require('./models/Farm');
const Field = require('./models/Field');
const Crop = require('./models/Crop');
const Task = require('./models/Task');

// Malaysian rice varieties
const riceVarieties = [
  'MR220', 'MR219', 'MR263', 'MR284', 'MR297',
  'Bario', 'Fragrant Rice', 'Basmati', 'Jasmine Rice'
];

// Helper functions
const getRandomDate = (start, end) => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

const getRandomElement = (arr) => arr[Math.floor(Math.random() * arr.length)];

const getRandomNumber = (min, max) => Math.random() * (max - min) + min;

const seedCropsAndTasks = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/farm-management');
    console.log('Connected to MongoDB');

    // Find demo user
    const demoUser = await User.findOne({ username: 'demo' });
    if (!demoUser) {
      console.log('Demo user not found. Please run the main seed script first.');
      return;
    }

    // Find all farms and fields
    const farms = await Farm.find({ owner: demoUser._id });
    const fields = await Field.find({ farm: { $in: farms.map(f => f._id) } });

    console.log(`Found ${farms.length} farms and ${fields.length} fields`);

    // Clear existing crops and tasks
    await Crop.deleteMany({ field: { $in: fields.map(f => f._id) } });
    await Task.deleteMany({ farm: { $in: farms.map(f => f._id) } });
    console.log('Cleared existing crops and tasks');

    // Create crops for each field
    const crops = [];
    for (const field of fields) {
      // Create 2-3 crop cycles per field
      const numCrops = Math.floor(Math.random() * 2) + 2;
      
      for (let k = 0; k < numCrops; k++) {
        const plantingDate = getRandomDate(new Date(2024, 0, 1), new Date(2024, 8, 31));
        const expectedHarvestDate = new Date(plantingDate);
        expectedHarvestDate.setMonth(expectedHarvestDate.getMonth() + 4); // 4 months growing cycle
        
        const isHarvested = expectedHarvestDate < new Date();
        const actualHarvestDate = isHarvested ? getRandomDate(expectedHarvestDate, new Date()) : null;
        
        const expectedYield = getRandomNumber(4, 8); // tons per hectare
        const actualYield = isHarvested ? expectedYield * getRandomNumber(0.8, 1.2) : null;
        
        const varietyName = getRandomElement(riceVarieties);
        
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
        crops.push(crop);
        console.log(`Crop ${crop.variety} created for ${field.name}`);
      }
    }

    // Create detailed tasks for farms
    const taskTypes = ['planting', 'fertilizing', 'irrigation', 'pest_control', 'harvesting', 'maintenance', 'monitoring'];
    const taskDetails = {
      planting: [
        { title: 'Prepare seedbed', description: 'Prepare and level the seedbed for rice planting', duration: 4 },
        { title: 'Transplant seedlings', description: 'Transplant 21-day old seedlings to main field', duration: 6 },
        { title: 'Direct seeding', description: 'Direct seed rice in prepared field', duration: 3 },
        { title: 'Apply pre-emergence herbicide', description: 'Apply herbicide before rice emergence', duration: 2 }
      ],
      fertilizing: [
        { title: 'Apply base fertilizer', description: 'Apply NPK base fertilizer before planting', duration: 3 },
        { title: 'First top dressing', description: 'Apply urea fertilizer at tillering stage', duration: 2 },
        { title: 'Second top dressing', description: 'Apply urea fertilizer at panicle initiation', duration: 2 },
        { title: 'Apply compound fertilizer', description: 'Apply compound fertilizer for grain filling', duration: 2 }
      ],
      irrigation: [
        { title: 'Initial flooding', description: 'Flood field after transplanting', duration: 1 },
        { title: 'Maintain water level', description: 'Maintain 5cm water depth', duration: 1 },
        { title: 'Drain field', description: 'Drain field before harvest', duration: 2 },
        { title: 'Intermittent irrigation', description: 'Apply water as needed during dry periods', duration: 1 }
      ],
      pest_control: [
        { title: 'Monitor brown planthopper', description: 'Check and monitor brown planthopper population', duration: 2 },
        { title: 'Apply insecticide', description: 'Spray insecticide for pest control', duration: 3 },
        { title: 'Weed control', description: 'Manual or chemical weed control', duration: 4 },
        { title: 'Disease monitoring', description: 'Monitor for rice blast and other diseases', duration: 2 }
      ],
      harvesting: [
        { title: 'Check grain maturity', description: 'Check if grains are ready for harvest', duration: 1 },
        { title: 'Harvest rice', description: 'Cut and collect mature rice plants', duration: 8 },
        { title: 'Dry grains', description: 'Sun dry harvested rice to proper moisture content', duration: 12 },
        { title: 'Thresh and clean', description: 'Separate grains from stalks and clean', duration: 4 }
      ],
      maintenance: [
        { title: 'Repair field bunds', description: 'Fix damaged field boundaries and water retention', duration: 6 },
        { title: 'Clean irrigation channels', description: 'Remove debris from water channels', duration: 4 },
        { title: 'Service machinery', description: 'Maintain and service farm equipment', duration: 3 },
        { title: 'Prepare storage', description: 'Clean and prepare grain storage facilities', duration: 2 }
      ],
      monitoring: [
        { title: 'Check crop growth', description: 'Monitor rice growth and development stages', duration: 1 },
        { title: 'Soil testing', description: 'Test soil pH and nutrient levels', duration: 2 },
        { title: 'Water quality check', description: 'Test irrigation water quality', duration: 1 },
        { title: 'Yield estimation', description: 'Estimate expected yield before harvest', duration: 2 }
      ]
    };

    // Create tasks for each farm
    for (const farm of farms) {
      const farmFields = fields.filter(f => f.farm.toString() === farm._id.toString());
      const farmCrops = crops.filter(c => {
        const field = farmFields.find(f => f._id.toString() === c.field.toString());
        return field !== undefined;
      });
      
      // Create 20-30 tasks per farm
      const numTasks = Math.floor(Math.random() * 11) + 20;
      
      for (let t = 0; t < numTasks; t++) {
        const taskType = getRandomElement(taskTypes);
        const taskDetail = getRandomElement(taskDetails[taskType]);
        const field = getRandomElement(farmFields);
        const fieldCrops = farmCrops.filter(c => c.field.toString() === field._id.toString());
        
        const dueDate = getRandomDate(new Date(2024, 0, 1), new Date(2024, 11, 31));
        const isCompleted = dueDate < new Date() && Math.random() > 0.2;
        
        const task = new Task({
          title: taskDetail.title,
          description: `${taskDetail.description} for ${field.name}`,
          type: taskType,
          priority: getRandomElement(['low', 'medium', 'high']),
          status: isCompleted ? 'completed' : getRandomElement(['pending', 'in_progress']),
          assignedTo: demoUser._id,
          farm: farm._id,
          field: field._id,
          crop: fieldCrops.length > 0 ? getRandomElement(fieldCrops)._id : null,
          dueDate: dueDate,
          completedDate: isCompleted ? getRandomDate(dueDate, new Date()) : null,
          estimatedDuration: taskDetail.duration,
          actualDuration: isCompleted ? taskDetail.duration * getRandomNumber(0.8, 1.3) : null,
          resources: [
            {
              name: taskType === 'fertilizing' ? 'NPK Fertilizer' : 
                    taskType === 'pest_control' ? 'Pesticide' : 
                    taskType === 'irrigation' ? 'Water' : 'Labor',
              quantity: getRandomNumber(1, 10),
              unit: taskType === 'fertilizing' ? 'bags' : 
                    taskType === 'pest_control' ? 'L' : 
                    taskType === 'irrigation' ? 'hours' : 'hours'
            }
          ],
          cost: Math.round(getRandomNumber(100, 1200)),
          notes: `${taskType} task for ${field.name} in ${farm.name}`
        });
        
        await task.save();
        console.log(`Task created: ${task.title} for ${farm.name}`);
      }
    }

    console.log('\n=== CROPS AND TASKS SEEDING COMPLETED ===');
    console.log(`- ${crops.length} Rice Crop Records created`);
    console.log(`- Multiple detailed tasks created for each farm`);
    console.log('- Tasks include planting, fertilizing, irrigation, pest control, harvesting, maintenance, and monitoring');
    console.log('- Each crop has realistic yield data, expenses, and revenue information');

  } catch (error) {
    console.error('Error seeding crops and tasks:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
};

// Run the seed function
seedCropsAndTasks();