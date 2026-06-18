const { pool } = require('../config/database');

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
    try {
        const [donors] = await pool.query('SELECT COUNT(*) as count FROM donors');
        const [inventory] = await pool.query('SELECT SUM(units_available) as total FROM blood_inventory');
        const [pending] = await pool.query('SELECT COUNT(*) as count FROM blood_requests WHERE status = "Pending"');
        const [lives] = await pool.query('SELECT SUM(total_donations) as lives FROM donors');

        res.json({
            activeDonors: donors[0].count,
            bloodUnits: inventory[0].total || 0,
            pendingRequests: pending[0].count,
            livesSaved: lives[0].lives || 0
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Blood group statistics
const getBloodStats = async (req, res) => {
    try {
        const [stats] = await pool.query(
            `SELECT blood_group, COUNT(*) as donor_count, SUM(total_donations) as total_donations 
             FROM donors GROUP BY blood_group`
        );
        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Donor of the month
const getDonorOfMonth = async (req, res) => {
    try {
        const [donor] = await pool.query(
            `SELECT donor_code, full_name, blood_group, total_donations, phone, city, gender 
             FROM donors ORDER BY total_donations DESC, registration_date DESC LIMIT 1`
        );
        res.json(donor[0] || {});
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Donors by city
const getDonorsByCity = async (req, res) => {
    try {
        const [cities] = await pool.query(
            `SELECT city, COUNT(*) as donor_count 
             FROM donors WHERE city IS NOT NULL AND city != '' 
             GROUP BY city ORDER BY donor_count DESC LIMIT 5`
        );
        res.json(cities);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Recent activity
const getRecentActivity = async (req, res) => {
    try {
        const [activities] = await pool.query(`
            (SELECT 'donation' as type, donor_code as code, full_name as name, 
                    blood_group, registration_date as date 
             FROM donors ORDER BY registration_date DESC LIMIT 5)
            UNION ALL
            (SELECT 'request' as type, request_id as code, patient_name as name,
                    patient_blood_group as blood_group, request_date as date 
             FROM blood_requests ORDER BY request_date DESC LIMIT 5)
            ORDER BY date DESC LIMIT 10
        `);
        res.json(activities);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Monthly trends
const getMonthlyTrends = async (req, res) => {
    try {
        const [trends] = await pool.query(
            `SELECT DATE_FORMAT(registration_date, '%Y-%m') as month, COUNT(*) as donations 
             FROM donors WHERE registration_date >= DATE_SUB(NOW(), INTERVAL 6 MONTH) 
             GROUP BY DATE_FORMAT(registration_date, '%Y-%m') ORDER BY month DESC`
        );
        res.json(trends);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Request analytics
const getRequestAnalytics = async (req, res) => {
    try {
        const [analytics] = await pool.query(
            `SELECT patient_blood_group as blood_group, 
                    COUNT(*) as total_requests,
                    SUM(CASE WHEN status = 'Approved' THEN 1 ELSE 0 END) as fulfilled,
                    SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pending
             FROM blood_requests GROUP BY patient_blood_group`
        );
        res.json(analytics);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    getDashboardStats,
    getBloodStats,
    getDonorOfMonth,
    getDonorsByCity,
    getRecentActivity,
    getMonthlyTrends,
    getRequestAnalytics
};