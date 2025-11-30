/**
 * Ultrasound Image Prediction Module
 *
 * Spawns the TensorFlow prediction script to classify ultrasound images.
 */

const { spawn } = require('child_process');
const path = require('path');

async function predictUltrasound(imagePath) {
    return new Promise((resolve, reject) => {
        const pythonScript = path.join(__dirname, 'predict_ultrasound.py');
        const pythonCommand = process.platform === 'win32' ? 'python' : 'python3';

        const pythonArgs = [pythonScript, imagePath];
        const python = spawn(pythonCommand, pythonArgs);

        let output = '';
        let errorOutput = '';

        python.stdout.on('data', (data) => {
            output += data.toString();
        });

        python.stderr.on('data', (data) => {
            errorOutput += data.toString();
        });

        python.on('close', (code) => {
            if (code === 0) {
                try {
                    const result = JSON.parse(output.trim());
                    if (result.error) {
                        reject(new Error(result.error));
                        return;
                    }
                    resolve(result);
                } catch (parseError) {
                    reject(
                        new Error(
                            `Failed to parse ultrasound prediction result: ${parseError.message}\nOutput: ${output}\nError: ${errorOutput}`
                        )
                    );
                }
            } else {
                const err = errorOutput || output || 'Unknown error';
                reject(new Error(`Ultrasound python script failed (code ${code}): ${err}`));
            }
        });

        python.on('error', (error) => {
            if (error.code === 'ENOENT') {
                reject(
                    new Error(
                        `Python not found. Please install Python and ensure it is on PATH. Tried: ${pythonCommand}`
                    )
                );
            } else {
                reject(new Error(`Failed to spawn Python process: ${error.message}`));
            }
        });
    });
}

module.exports = {
    predictUltrasound,
};


