const { pool } = require('../config/database');

// Get all requests
const getAllRequests = async (req, res) => {
    try {
        const [requests] = await pool.query('SELECT * FROM blood_requests ORDER BY request_date DESC LIMIT 20');
        res.json(requests);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get urgent requests
const getUrgentRequests = async (req, res) => {
    try {
        const [requests] = await pool.query(
            `SELECT * FROM blood_requests 
             WHERE status = 'Pending' 
             ORDER BY urgency_level DESC, request_date ASC 
             LIMIT 5`
        );
        res.json(requests);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Create new request
const createRequest = async (req, res) => {
    const { patient_name, blood_group, units_needed, hospital, contact_phone, urgency_level, patient_age } = req.body;

    if (!patient_name || !blood_group || !units_needed || !contact_phone) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const request_number = 'REQ' + Date.now().toString().slice(-8);

    try {
        // Check availability
        const [inventory] = await pool.query('SELECT units_available FROM blood_inventory WHERE blood_group = ?', [blood_group]);
        if (inventory.length === 0 || inventory[0].units_available < units_needed) {
            return res.status(400).json({ error: 'Insufficient blood units available.' });
        }

        const [result] = await pool.query(
            `INSERT INTO blood_requests (
                request_number, patient_name, patient_age, patient_blood_group, 
                units_requested, hospital_name, contact_phone, urgency_level, 
                required_by_date, contact_person
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, DATE_ADD(CURDATE(), INTERVAL 3 DAY), ?)`,
            [request_number, patient_name, patient_age || 30, blood_group, units_needed,
            hospital || 'General Hospital', contact_phone, urgency_level || 'Normal', patient_name || ' (Self)']
        );

        res.json({ success: true, message: 'Emergency request submitted successfully', request_number });
    } catch (error) {
        console.error('Request creation error:', error);
        res.status(500).json({ error: error.message });
    }
};

// Update request status
const updateRequestStatus = async (req, res) => {
    const { status } = req.body;
    const { request_id } = req.params;

    try {
        await pool.query('UPDATE blood_requests SET status = ?, approved_date = NOW() WHERE request_id = ?', [status, request_id]);

        if (status === 'Approved') {
            const [request] = await pool.query(
                'SELECT patient_blood_group, units_requested FROM blood_requests WHERE request_id = ?',
                [request_id]
            );
            if (request[0]) {
                await pool.query('UPDATE blood_inventory SET units_available = units_available - ? WHERE blood_group = ?',
                    [request[0].units_requested, request[0].patient_blood_group]);

                // Create transfusion record
                const transfusion_number = 'TRF' + Date.now().toString().slice(-8);
                await pool.query(
                    'INSERT INTO blood_transfusions (transfusion_number, request_id, blood_group, units_transfused) VALUES (?, ?, ?, ?)',
                    [transfusion_number, request_id, request[0].patient_blood_group, request[0].units_requested]
                );
            }
        }

        res.json({ success: true, message: `Request ${status}` });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { getAllRequests, getUrgentRequests, createRequest, updateRequestStatus };