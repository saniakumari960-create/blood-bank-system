const { pool } = require('../config/database');

// Get all inventory
const getAllInventory = async (req, res) => {
    try {
        const [inventory] = await pool.query('SELECT * FROM blood_inventory ORDER BY blood_group');
        res.json(inventory);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get low stock alerts
const getLowStockAlerts = async (req, res) => {
    try {
        const [alerts] = await pool.query('SELECT * FROM blood_inventory WHERE units_available < 5');
        res.json(alerts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Update inventory
const updateInventory = async (req, res) => {
    const { units_available } = req.body;
    const { blood_group } = req.params;

    try {
        await pool.query('UPDATE blood_inventory SET units_available = ? WHERE blood_group = ?', [units_available, blood_group]);
        res.json({ success: true, message: 'Inventory updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Add units to inventory
const addInventory = async (req, res) => {
    const { blood_group, units } = req.body;
    try {
        await pool.query(
            'UPDATE blood_inventory SET units_available = units_available + ? WHERE blood_group = ?',
            [units, blood_group]
        );
        res.json({ success: true, message: 'Inventory updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { getAllInventory, getLowStockAlerts, updateInventory, addInventory };