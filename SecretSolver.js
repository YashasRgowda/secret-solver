const fs = require('fs');

class SecretSolver {
    constructor() {}

    // Read test case from JSON file
    readTestCase(filename) {
        try {
            const data = fs.readFileSync(filename, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            console.error('Error reading file:', error.message);
            return null;
        }
    }

    // Convert from any base to decimal
    convertFromBase(value, base) {
        const baseNum = parseInt(base);
        let result = 0;
        
        for (let i = 0; i < value.length; i++) {
            const digit = value[value.length - 1 - i];
            let digitValue;
            
            if (digit >= '0' && digit <= '9') {
                digitValue = parseInt(digit);
            } else {
                // Handle a-f for hex
                digitValue = digit.toLowerCase().charCodeAt(0) - 'a'.charCodeAt(0) + 10;
            }
            
            result += digitValue * Math.pow(baseNum, i);
        }
        
        return result;
    }

    // Extract coordinates from JSON
    extractPoints(data) {
        const points = [];
        const keys = Object.keys(data);
        
        for (let key of keys) {
            if (key !== 'keys') {
                const x = parseInt(key);
                const encodedY = data[key].value;
                const base = data[key].base;
                const y = this.convertFromBase(encodedY, base);
                points.push({ x, y });
            }
        }
        
        return points;
    }

    // Lagrange interpolation to find constant term
    lagrangeInterpolation(points, k) {
        const selectedPoints = points.slice(0, k);
        let constantTerm = 0;
        
        for (let i = 0; i < selectedPoints.length; i++) {
            let li = 1;
            
            for (let j = 0; j < selectedPoints.length; j++) {
                if (i !== j) {
                    li *= (0 - selectedPoints[j].x) / (selectedPoints[i].x - selectedPoints[j].x);
                }
            }
            
            constantTerm += selectedPoints[i].y * li;
        }
        
        return Math.round(constantTerm);
    }

    // Main solving function
    solve(filename) {
        console.log(`Solving ${filename}`);
        
        const data = this.readTestCase(filename);
        if (!data) return null;
        
        const n = data.keys.n;
        const k = data.keys.k;
        
        const points = this.extractPoints(data);
        
        console.log('Decoded Points:');
        points.forEach(point => {
            console.log(`(${point.x}, ${point.y})`);
        });
        
        const secret = this.lagrangeInterpolation(points, k);
        
        console.log(`c = ${secret}`);
        return secret;
    }
}

// Main execution
function main() {
    const solver = new SecretSolver();
    
    // Process both test cases
    solver.solve('./data/testcase1.json');
    solver.solve('./data/testcase2.json');
}

module.exports = SecretSolver;

if (require.main === module) {
    main();
}