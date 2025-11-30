const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { predictPCOS } = require('./ml/pcosModel');
const { predictUltrasound } = require('./ml/ultrasoundModel');

const app = express();
const PORT = process.env.PORT || 3000;
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}
const upload = multer({
    dest: uploadsDir,
    fileFilter: (_req, file, cb) => {
        if (file.mimetype && file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image uploads are supported'));
        }
    },
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the parent directory (frontend)
app.use(express.static(path.join(__dirname, '..')));

// API Routes
app.post('/api/predict', async (req, res) => {
    try {
        const assessmentData = req.body;
        
        // Validate required fields
        if (!assessmentData.age || !assessmentData.weight || !assessmentData.height) {
            return res.status(400).json({ 
                error: 'Missing required fields: age, weight, height' 
            });
        }

        // Process the data and get prediction
        const prediction = await predictPCOS(assessmentData);
        
        res.json({
            success: true,
            score: prediction.score,
            riskLevel: prediction.riskLevel,
            probability: prediction.probability
        });
    } catch (error) {
        console.error('Prediction error:', error);
        res.status(500).json({ 
            error: 'Failed to process prediction',
            message: error.message 
        });
    }
});

app.post('/api/predict-image', upload.single('image'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'Image file is required (multipart/form-data field name "image")' });
    }

    try {
        const prediction = await predictUltrasound(req.file.path);
        res.json(prediction);
    } catch (error) {
        console.error('Ultrasound prediction error:', error);
        res.status(500).json({
            error: 'Failed to process ultrasound prediction',
            message: error.message,
        });
    } finally {
        fs.promises
            .unlink(req.file.path)
            .catch((cleanupError) => console.warn('Failed to clean uploaded file:', cleanupError));
    }
});

// Aura event logging endpoint (simple file-based storage)
app.post('/api/aura/log', async (req, res) => {
    try {
        const event = req.body || {};
        event.receivedAt = new Date().toISOString();
        event.ip = req.ip || req.socket.remoteAddress || null;

        const logFile = path.join(uploadsDir, 'aura_logs.json');
        let logs = [];
        try {
            const content = await fs.promises.readFile(logFile, 'utf8');
            logs = JSON.parse(content || '[]');
        } catch (e) {
            // file may not exist or parse failed — start fresh
            logs = [];
        }

        logs.push(event);
        await fs.promises.writeFile(logFile, JSON.stringify(logs, null, 2), 'utf8');

        res.json({ success: true, saved: true });
    } catch (error) {
        console.error('Failed to save aura log:', error);
        res.status(500).json({ success: false, error: 'Failed to save aura log' });
    }
});

// Multer error handler
app.use((err, _req, res, next) => {
    if (err instanceof multer.MulterError || err.message === 'Only image uploads are supported') {
        return res.status(400).json({ error: err.message });
    }
    return next(err);
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'PCOS Prediction API is running' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`API endpoint: http://localhost:${PORT}/api/predict`);
});

