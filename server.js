const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'registrations.json');

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Ensure data directory and file exist
async function initializeDataFile() {
    try {
        await fs.mkdir(path.join(__dirname, 'data'), { recursive: true });
        try {
            await fs.access(DATA_FILE);
        } catch {
            // File doesn't exist, create it with empty array
            await fs.writeFile(DATA_FILE, JSON.stringify([]));
        }
    } catch (error) {
        console.error('Error initializing data file:', error);
    }
}

// Helper function to read registrations
async function readRegistrations() {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading registrations:', error);
        return [];
    }
}

// Helper function to write registrations
async function writeRegistrations(registrations) {
    try {
        await fs.writeFile(DATA_FILE, JSON.stringify(registrations, null, 2));
        return true;
    } catch (error) {
        console.error('Error writing registrations:', error);
        return false;
    }
}

// Validation function
function validateRegistration(data) {
    const errors = [];
    
    if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
        errors.push('Name is required and must be a non-empty string');
    }
    
    if (!data.email || typeof data.email !== 'string') {
        errors.push('Email is required');
    } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(data.email)) {
            errors.push('Invalid email format');
        }
    }
    
    if (!data.eventName || typeof data.eventName !== 'string' || data.eventName.trim().length === 0) {
        errors.push('Event name is required and must be a non-empty string');
    }
    
    return errors;
}

// Initialize data file on server start
initializeDataFile();

// POST /register - Register a new participant
app.post('/register', async (req, res) => {
    try {
        const registration = req.body;
        
        // Validate input
        const errors = validateRegistration(registration);
        if (errors.length > 0) {
            return res.status(400).json({
                success: false,
                errors: errors
            });
        }

        // Read existing registrations
        const registrations = await readRegistrations();

        // Check for duplicate email for same event
        const existingRegistration = registrations.find(r => 
            r.email.toLowerCase() === registration.email.toLowerCase() && 
            r.eventName.toLowerCase() === registration.eventName.toLowerCase()
        );

        if (existingRegistration) {
            return res.status(409).json({
                success: false,
                error: 'Participant already registered for this event'
            });
        }

        // Create new registration with metadata
        const newRegistration = {
            id: uuidv4(),
            name: registration.name.trim(),
            email: registration.email.toLowerCase().trim(),
            eventName: registration.eventName.trim(),
            registeredAt: new Date().toISOString()
        };

        // Add to registrations
        registrations.push(newRegistration);
        
        // Save to file
        const saved = await writeRegistrations(registrations);
        
        if (saved) {
            res.status(201).json({
                success: true,
                message: 'Registration successful',
                data: newRegistration
            });
        } else {
            throw new Error('Failed to save registration');
        }

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
});

// GET /registrations - Fetch all registrations
app.get('/registrations', async (req, res) => {
    try {
        const registrations = await readRegistrations();
        
        // Optional: Add query parameters for filtering
        const { event, email } = req.query;
        
        let filteredRegistrations = [...registrations];
        
        if (event) {
            filteredRegistrations = filteredRegistrations.filter(r => 
                r.eventName.toLowerCase().includes(event.toLowerCase())
            );
        }
        
        if (email) {
            filteredRegistrations = filteredRegistrations.filter(r => 
                r.email.toLowerCase().includes(email.toLowerCase())
            );
        }
        
        res.status(200).json({
            success: true,
            count: filteredRegistrations.length,
            data: filteredRegistrations
        });
        
    } catch (error) {
        console.error('Error fetching registrations:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'healthy',
        timestamp: new Date().toISOString()
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`API endpoints:`);
    console.log(`- POST http://localhost:${PORT}/register`);
    console.log(`- GET http://localhost:${PORT}/registrations`);
    console.log(`- GET http://localhost:${PORT}/health`);
});