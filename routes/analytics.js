const express = require('express');
const Farm = require('../models/Farm');
const Field = require('../models/Field');
const Crop = require('../models/Crop');
const Task = require('../models/Task');
const Inventory = require('../models/Inventory');
const auth = require('../middleware/auth');

const router = express.Router();

// Get dashboard analytics
router.get('/dashboard', auth, async (req, res) => {
  try {
    const userFarms = await Farm.find({ owner: req.userId }).select('_id');
    const farmIds = userFarms.map(farm => farm._id);
    
    // Get basic counts
    const totalFarms = userFarms.length;
    const totalFields = await Field.countDocuments({ farm: { $in: farmIds } });
    
    const fields = await Field.find({ farm: { $in: farmIds } });
    const fieldIds = fields.map(field => field._id);
    
    const totalArea = fields.reduce((sum, field) => sum + field.area, 0);
    const activeCrops = await Crop.countDocuments({ 
      field: { $in: fieldIds },
      growthStage: { $ne: 'harvested' }
    });
    
    // Get pending tasks
    const pendingTasks = await Task.countDocuments({
      farm: { $in: farmIds },
      status: 'pending'
    });
    
    // Get recent tasks (formatted for frontend)
    const recentTasksData = await Task.find({ farm: { $in: farmIds } })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('farm', 'name')
      .populate('field', 'name');
    
    const recentTasks = recentTasksData.map(task => ({
      title: task.title,
      status: task.status,
      priority: task.priority,
      fieldName: task.field?.name || 'Unknown Field',
      dueDate: task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'
    }));
    
    // Get crop distribution (formatted for frontend)
    const cropDistributionData = await Crop.aggregate([
      { $match: { field: { $in: fieldIds } } },
      { $group: { _id: '$variety', count: { $sum: 1 } } }
    ]);
    
    const cropDistribution = cropDistributionData.map(item => ({
      name: item._id || 'Unknown',
      value: item.count
    }));
    
    // Get yield trends for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const yieldData = await Crop.find({
      field: { $in: fieldIds },
      $or: [
        { actualHarvestDate: { $gte: sixMonthsAgo } },
        { expectedHarvestDate: { $gte: sixMonthsAgo } }
      ]
    }).populate('field', 'area').select('actualHarvestDate expectedHarvestDate yieldData variety field');
    
    // Process yield trends by month
    const yieldTrends = [];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    
    for (let i = 0; i < 6; i++) {
      const monthDate = new Date();
      monthDate.setMonth(monthDate.getMonth() - (5 - i));
      const monthStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
      const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0);
      
      const monthCrops = yieldData.filter(crop => {
        const harvestDate = crop.actualHarvestDate || crop.expectedHarvestDate;
        return harvestDate && harvestDate >= monthStart && harvestDate <= monthEnd;
      });
      
      const monthYield = monthCrops.reduce((sum, crop) => {
        const yield = crop.yieldData?.actualYield || crop.yieldData?.expectedYield || 0;
        const area = crop.field?.area || 1;
        return sum + (yield * area);
      }, 0);
      
      yieldTrends.push({
        month: monthNames[monthDate.getMonth() % 6] || monthDate.toLocaleDateString('en', { month: 'short' }),
        yield: parseFloat((monthYield / (monthCrops.length || 1)).toFixed(2))
      });
    }
    
    // Low stock alerts
    const lowStockItems = await Inventory.find({
      farm: { $in: farmIds },
      $expr: { $lte: ['$currentStock', '$minimumStock'] }
    }).populate('farm', 'name');
    
    const alerts = lowStockItems.map(item => ({
      severity: 'warning',
      message: `Low stock: ${item.itemName} (${item.currentStock}/${item.minimumStock})`
    }));
    
    // Add default alert if no alerts
    if (alerts.length === 0) {
      alerts.push({
        severity: 'info',
        message: 'No active alerts'
      });
    }
    
    res.json({
      summary: {
        totalFarms,
        totalFields,
        totalArea: totalArea.toFixed(2),
        activeCrops,
        pendingTasks
      },
      recentTasks,
      cropDistribution,
      yieldTrends,
      alerts
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get comprehensive analytics data
router.get('/comprehensive', auth, async (req, res) => {
  try {
    const { startDate, endDate, farmId } = req.query;
    
    // Build farm filter
    let farmFilter = { owner: req.userId };
    if (farmId && farmId !== 'all') {
      farmFilter._id = farmId;
    }
    
    const userFarms = await Farm.find(farmFilter).select('_id');
    const farmIds = userFarms.map(farm => farm._id);
    
    const fields = await Field.find({ farm: { $in: farmIds } });
    const fieldIds = fields.map(field => field._id);
    
    // Build date filter for crops - look at both planting and harvest dates
    let cropsFilter = { field: { $in: fieldIds } };
    
    if (startDate || endDate) {
      const dateConditions = [];
      
      if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        dateConditions.push(
          { plantingDate: { $gte: start, $lte: end } },
          { actualHarvestDate: { $gte: start, $lte: end } },
          { expectedHarvestDate: { $gte: start, $lte: end } }
        );
      } else if (startDate) {
        const start = new Date(startDate);
        dateConditions.push(
          { plantingDate: { $gte: start } },
          { actualHarvestDate: { $gte: start } },
          { expectedHarvestDate: { $gte: start } }
        );
      } else if (endDate) {
        const end = new Date(endDate);
        dateConditions.push(
          { plantingDate: { $lte: end } },
          { actualHarvestDate: { $lte: end } },
          { expectedHarvestDate: { $lte: end } }
        );
      }
      
      if (dateConditions.length > 0) {
        cropsFilter.$or = dateConditions;
      }
    }
    
    const crops = await Crop.find(cropsFilter).populate('field', 'area name');
    
    // Calculate summary data
    const totalProduction = crops.reduce((sum, crop) => {
      const yield = crop.yieldData?.actualYield || crop.yieldData?.expectedYield || 0;
      const area = crop.field?.area || 1;
      return sum + (yield * area);
    }, 0);
    
    const totalRevenue = crops.reduce((sum, crop) => {
      return sum + (crop.revenue || 0);
    }, 0);
    
    // Get tasks data
    const tasksFilter = { farm: { $in: farmIds } };
    if (startDate || endDate) {
      const taskDateFilter = {};
      if (startDate) taskDateFilter.$gte = new Date(startDate);
      if (endDate) taskDateFilter.$lte = new Date(endDate);
      tasksFilter.createdAt = taskDateFilter;
    }
    
    const tasks = await Task.find(tasksFilter);
    const totalCosts = tasks.reduce((sum, task) => sum + (task.cost || 0), 0);
    
    // Calculate expenses from crops
    const cropExpenses = crops.reduce((sum, crop) => {
      if (crop.expenses) {
        return sum + Object.values(crop.expenses).reduce((expSum, exp) => expSum + (exp || 0), 0);
      }
      return sum;
    }, 0);
    
    const totalExpenses = totalCosts + cropExpenses;
    
    // Calculate profit margin
    const profitMargin = totalRevenue > 0 ? ((totalRevenue - totalExpenses) / totalRevenue) * 100 : 0;
    
    // Crop distribution
    const cropDistribution = crops.reduce((acc, crop) => {
      const variety = crop.variety || 'Unknown';
      acc[variety] = (acc[variety] || 0) + 1;
      return acc;
    }, {});
    
    const cropDistributionArray = Object.entries(cropDistribution).map(([name, value]) => ({
      name,
      value
    }));
    
    // Production trends (monthly data for current year)
    const productionTrends = [];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    
    for (let i = 0; i < 12; i++) {
      const monthStart = new Date(currentYear, i, 1);
      const monthEnd = new Date(currentYear, i + 1, 0);
      
      const monthCrops = crops.filter(crop => {
        const harvestDate = crop.actualHarvestDate || crop.expectedHarvestDate;
        return harvestDate && harvestDate >= monthStart && harvestDate <= monthEnd;
      });
      
      const monthProduction = monthCrops.reduce((sum, crop) => {
        const yield = crop.yieldData?.actualYield || crop.yieldData?.expectedYield || 0;
        const area = crop.field?.area || 1;
        return sum + (yield * area);
      }, 0);
      
      const monthRevenue = monthCrops.reduce((sum, crop) => sum + (crop.revenue || 0), 0);
      
      productionTrends.push({
        month: monthNames[i],
        production: parseFloat(monthProduction.toFixed(2)),
        revenue: parseFloat(monthRevenue.toFixed(2)),
        target: parseFloat((monthProduction * 1.1).toFixed(2)) // 10% above actual as target
      });
    }
    
    // Task completion analysis
    const completedTasks = tasks.filter(task => task.status === 'completed').length;
    const pendingTasks = tasks.filter(task => task.status === 'pending').length;
    const inProgressTasks = tasks.filter(task => task.status === 'in_progress').length;
    
    const taskCompletion = [
      { name: 'Completed', value: completedTasks },
      { name: 'Pending', value: pendingTasks },
      { name: 'In Progress', value: inProgressTasks }
    ];
    
    // Cost analysis based on actual expenses
    const totalSeedsCost = crops.reduce((sum, crop) => sum + (crop.expenses?.seeds || 0), 0);
    const totalFertilizersCost = crops.reduce((sum, crop) => sum + (crop.expenses?.fertilizers || 0), 0);
    const totalLaborCost = crops.reduce((sum, crop) => sum + (crop.expenses?.labor || 0), 0);
    const totalMachineryCost = crops.reduce((sum, crop) => sum + (crop.expenses?.machinery || 0), 0);
    const totalOtherCost = crops.reduce((sum, crop) => sum + (crop.expenses?.other || 0), 0);
    
    const totalExpensesForAnalysis = totalSeedsCost + totalFertilizersCost + totalLaborCost + totalMachineryCost + totalOtherCost;
    
    const costAnalysis = [
      { 
        name: 'Seeds', 
        amount: totalSeedsCost, 
        percentage: totalExpensesForAnalysis > 0 ? Math.round((totalSeedsCost / totalExpensesForAnalysis) * 100) : 0 
      },
      { 
        name: 'Fertilizers', 
        amount: totalFertilizersCost, 
        percentage: totalExpensesForAnalysis > 0 ? Math.round((totalFertilizersCost / totalExpensesForAnalysis) * 100) : 0 
      },
      { 
        name: 'Labor', 
        amount: totalLaborCost, 
        percentage: totalExpensesForAnalysis > 0 ? Math.round((totalLaborCost / totalExpensesForAnalysis) * 100) : 0 
      },
      { 
        name: 'Machinery', 
        amount: totalMachineryCost, 
        percentage: totalExpensesForAnalysis > 0 ? Math.round((totalMachineryCost / totalExpensesForAnalysis) * 100) : 0 
      },
      { 
        name: 'Other', 
        amount: totalOtherCost, 
        percentage: totalExpensesForAnalysis > 0 ? Math.round((totalOtherCost / totalExpensesForAnalysis) * 100) : 0 
      }
    ];
    
    // Yield analysis
    const yieldAnalysis = crops
      .filter(crop => crop.yieldData && (crop.yieldData.actualYield || crop.yieldData.expectedYield))
      .map(crop => ({
        fieldName: crop.field?.name || 'Unknown Field',
        variety: crop.variety,
        expectedYield: crop.yieldData?.expectedYield || 0,
        actualYield: crop.yieldData?.actualYield || 0,
        efficiency: crop.yieldData?.actualYield && crop.yieldData?.expectedYield 
          ? parseFloat(((crop.yieldData.actualYield / crop.yieldData.expectedYield) * 100).toFixed(1))
          : 0
      }))
      .sort((a, b) => b.actualYield - a.actualYield);
    
    // Financial data for charts
    const financialData = productionTrends.map(trend => ({
      month: trend.month,
      revenue: trend.revenue,
      expenses: totalExpenses / 12, // Distribute expenses evenly
      profit: trend.revenue - (totalExpenses / 12)
    }));
    
    // Weather impact (simulated data - you can replace with real weather API)
    const weatherImpact = [
      { month: 'Jan', rainfall: 120, temperature: 26, yield: 4.2 },
      { month: 'Feb', rainfall: 80, temperature: 27, yield: 4.0 },
      { month: 'Mar', rainfall: 150, temperature: 28, yield: 4.5 },
      { month: 'Apr', rainfall: 200, temperature: 29, yield: 4.8 },
      { month: 'May', rainfall: 180, temperature: 30, yield: 4.6 },
      { month: 'Jun', rainfall: 160, temperature: 29, yield: 4.4 }
    ];
    
    // Calculate average yield
    const averageYield = yieldAnalysis.length > 0 
      ? parseFloat((yieldAnalysis.reduce((sum, item) => sum + item.actualYield, 0) / yieldAnalysis.length).toFixed(2))
      : 0;
    
    // Calculate yield variance
    const yieldVariance = yieldAnalysis.length > 0 && averageYield > 0
      ? parseFloat((Math.sqrt(yieldAnalysis.reduce((sum, item) => sum + Math.pow(item.actualYield - averageYield, 2), 0) / yieldAnalysis.length) / averageYield * 100).toFixed(1))
      : 0;
    
    res.json({
      summary: {
        totalProduction: parseFloat(totalProduction.toFixed(2)),
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        profitMargin: parseFloat(profitMargin.toFixed(2)),
        totalCosts: parseFloat(totalExpenses.toFixed(2)),
        averageYield: averageYield,
        yieldVariance: yieldVariance,
        productionChange: 5.2, // You can calculate this based on historical data
        revenueChange: 8.1, // You can calculate this based on historical data
        marginChange: 2.3, // You can calculate this based on historical data
        yieldChange: 3.5 // You can calculate this based on historical data
      },
      productionTrends,
      cropDistribution: cropDistributionArray,
      financialData,
      yieldAnalysis,
      taskCompletion,
      weatherImpact,
      costAnalysis
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Export analytics report
router.get('/export', auth, async (req, res) => {
  try {
    const { startDate, endDate, farmId, format } = req.query;
    
    // Get the same data as comprehensive analytics
    let farmFilter = { owner: req.userId };
    if (farmId && farmId !== 'all') {
      farmFilter._id = farmId;
    }
    
    const userFarms = await Farm.find(farmFilter).select('_id name');
    const farmIds = userFarms.map(farm => farm._id);
    
    const fields = await Field.find({ farm: { $in: farmIds } });
    const fieldIds = fields.map(field => field._id);
    
    // Build date filter for crops
    let cropsFilter = { field: { $in: fieldIds } };
    
    if (startDate || endDate) {
      const dateConditions = [];
      
      if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        dateConditions.push(
          { plantingDate: { $gte: start, $lte: end } },
          { actualHarvestDate: { $gte: start, $lte: end } },
          { expectedHarvestDate: { $gte: start, $lte: end } }
        );
      } else if (startDate) {
        const start = new Date(startDate);
        dateConditions.push(
          { plantingDate: { $gte: start } },
          { actualHarvestDate: { $gte: start } },
          { expectedHarvestDate: { $gte: start } }
        );
      } else if (endDate) {
        const end = new Date(endDate);
        dateConditions.push(
          { plantingDate: { $lte: end } },
          { actualHarvestDate: { $lte: end } },
          { expectedHarvestDate: { $lte: end } }
        );
      }
      
      if (dateConditions.length > 0) {
        cropsFilter.$or = dateConditions;
      }
    }
    
    const crops = await Crop.find(cropsFilter).populate('field', 'area name');
    const tasks = await Task.find({ farm: { $in: farmIds } });
    
    // Calculate summary data
    const totalProduction = crops.reduce((sum, crop) => {
      const yield = crop.yieldData?.actualYield || crop.yieldData?.expectedYield || 0;
      const area = crop.field?.area || 1;
      return sum + (yield * area);
    }, 0);
    
    const totalRevenue = crops.reduce((sum, crop) => sum + (crop.revenue || 0), 0);
    const totalExpenses = crops.reduce((sum, crop) => {
      if (crop.expenses) {
        return sum + Object.values(crop.expenses).reduce((expSum, exp) => expSum + (exp || 0), 0);
      }
      return sum;
    }, 0);
    
    const profitMargin = totalRevenue > 0 ? ((totalRevenue - totalExpenses) / totalRevenue) * 100 : 0;
    
    // Create CSV content for both PDF and Excel (can be processed by frontend)
    const csvData = {
      summary: [
        ['Metric', 'Value'],
        ['Total Production (tons)', totalProduction.toFixed(2)],
        ['Total Revenue (RM)', totalRevenue.toFixed(2)],
        ['Total Expenses (RM)', totalExpenses.toFixed(2)],
        ['Profit Margin (%)', profitMargin.toFixed(2)]
      ],
      crops: [
        ['Field', 'Variety', 'Planting Date', 'Expected Yield (tons/ha)', 'Actual Yield (tons/ha)', 'Revenue (RM)'],
        ...crops.map(crop => [
          crop.field?.name || 'Unknown',
          crop.variety || 'Unknown',
          crop.plantingDate ? new Date(crop.plantingDate).toLocaleDateString() : 'N/A',
          crop.yieldData?.expectedYield || 0,
          crop.yieldData?.actualYield || 0,
          crop.revenue || 0
        ])
      ],
      tasks: [
        ['Task', 'Type', 'Status', 'Due Date', 'Cost (RM)'],
        ...tasks.slice(0, 50).map(task => [
          task.title || 'Unknown',
          task.type || 'Unknown',
          task.status || 'Unknown',
          task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A',
          task.cost || 0
        ])
      ]
    };
    
    // Convert to CSV format
    const csvContent = Object.entries(csvData).map(([section, data]) => {
      return `\n${section.toUpperCase()}\n` + data.map(row => row.join(',')).join('\n');
    }).join('\n\n');
    
    if (format === 'excel') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="farm-report-${new Date().toISOString().split('T')[0]}.csv"`);
      res.send(csvContent);
    } else {
      // For PDF, return JSON that frontend can convert
      res.json({
        reportData: csvData,
        metadata: {
          generatedDate: new Date().toISOString(),
          startDate: startDate || 'All time',
          endDate: endDate || 'Present',
          farmName: farmId !== 'all' ? userFarms[0]?.name : 'All Farms'
        }
      });
    }
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ message: 'Export failed', error: error.message });
  }
});

module.exports = router;