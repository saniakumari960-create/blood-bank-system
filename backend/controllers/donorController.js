const { pool } = require('../config/database');

// Get all donors
const getAllDonors = async (req, res) => {
    try {
        const [donors] = await pool.query('SELECT * FROM donors ORDER BY registration_date DESC');
        res.json(donors);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get single donor
const getDonorByCode = async (req, res) => {
    try {
        const [donor] = await pool.query('SELECT * FROM donors WHERE donor_code = ?', [req.params.donor_code]);
        if (donor.length === 0) {
            return res.status(404).json({ error: 'Donor not found' });
        }
        res.json(donor[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Register new donor
const registerDonor = async (req, res) => {
    const { full_name, age, blood_group, phone, city, gender, weight_kg, email, date_of_birth } = req.body;

    // Validate
    if (!full_name || !blood_group || !phone) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    // ✅ FIX: Generate donor code with current year (2026)
    const currentYear = new Date().getFullYear();

    // Get the next donor number for this year
    const getNextNumber = () => {
        return new Promise((resolve) => {
            pool.query(
                `SELECT donor_code FROM donors WHERE donor_code LIKE 'DON${currentYear}%' ORDER BY donor_code DESC LIMIT 1`,
                (err, results) => {
                    if (err || results.length === 0) {
                        resolve(1);
                    } else {
                        const lastCode = results[0].donor_code;
                        const lastNum = parseInt(lastCode.slice(-4));
                        resolve(lastNum + 1);
                    }
                }
            );
        });
    };

    const nextNum = await getNextNumber();
    const donor_code = `DON${currentYear}${nextNum.toString().padStart(4, '0')}`;

    try {
        const [result] = await pool.query(
            `INSERT INTO donors (donor_code, full_name, age, blood_group, phone, city, gender, weight_kg, email, date_of_birth, total_donations) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
            [donor_code, full_name, age || 25, blood_group, phone, city || '', gender || 'Male', weight_kg || null, email || null, date_of_birth || null]
        );

        // Update inventory
        await pool.query('UPDATE blood_inventory SET units_available = units_available + 1 WHERE blood_group = ?', [blood_group]);

        res.json({
            success: true,
            message: 'Donor registered successfully',
            donor_code: donor_code,
            donor_id: result.insertId
        });
    } catch (error) {
        console.error('Donor registration error:', error);
        res.status(500).json({ error: 'Registration failed: ' + error.message });
    }
};

// Update donor
const updateDonor = async (req, res) => {
    const { full_name, phone, city, email, weight_kg } = req.body;
    try {
        await pool.query(
            'UPDATE donors SET full_name = ?, phone = ?, city = ?, email = ?, weight_kg = ? WHERE donor_code = ?',
            [full_name, phone, city, email, weight_kg, req.params.donor_code]
        );
        res.json({ success: true, message: 'Donor updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Delete donor
const deleteDonor = async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM donors WHERE donor_code = ?', [req.params.donor_code]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Donor not found' });
        }
        res.json({ success: true, message: 'Donor deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Search donors
const searchDonors = async (req, res) => {
    const { q } = req.query;
    const searchTerm = `%${q}%`;
    try {
        const [donors] = await pool.query(
            `SELECT * FROM donors 
             WHERE full_name LIKE ? OR phone LIKE ? OR blood_group LIKE ? OR city LIKE ? OR donor_code LIKE ?
             LIMIT 20`,
            [searchTerm, searchTerm, searchTerm, searchTerm, searchTerm]
        );
        res.json(donors);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { getAllDonors, getDonorByCode, registerDonor, updateDonor, deleteDonor, searchDonors };