// Import required modules
const express = require("express");
const path = require("path");

// Create Express application
const app = express();
const PORT = 3000;

// Middleware to parse form data (POST requests)
app.use(express.urlencoded({ extended: true }));

// Middleware to serve static files (CSS)
app.use(express.static(path.join(__dirname, "public")));

// GET /
// This route renders the main HTML page with the BMI form
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});

// Helper function to calculate BMI
function calculateBMI(weightKg, heightM) {
  return weightKg / (heightM * heightM);
}

// Helper function to determine BMI category
function getBMICategory(bmi) {
  if (bmi < 18.5) return { text: "Underweight", className: "under" };
  if (bmi < 24.9) return { text: "Normal weight", className: "normal" };
  if (bmi < 29.9) return { text: "Overweight", className: "over" };
  return { text: "Obese", className: "obese" };
}

// POST /calculate-bmi
// This route receives height and weight, calculates BMI and returns the result
app.post("/calculate-bmi", (req, res) => {
  const weight = Number(req.body.weight);
  const heightCm = Number(req.body.height);

  // Basic validation: check if values are positive numbers
  if (!Number.isFinite(weight) || !Number.isFinite(heightCm) || weight <= 0 || heightCm <= 0) {
    return res.send(`
      <h2>Invalid input</h2>
      <p>Weight and height must be positive numbers.</p>
      <a href="/">Go back</a>
    `);
  }

  // Convert height from centimeters to meters
  const heightM = heightCm / 100;

  // Calculate BMI and round to one decimal
  const bmi = calculateBMI(weight, heightM);
  const roundedBMI = Math.round(bmi * 10) / 10;

  // Determine BMI category
  const category = getBMICategory(roundedBMI);

  // Send result as a simple HTML page
  res.send(`
    <!doctype html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>BMI Result</title>
      <link rel="stylesheet" href="/styles.css" />
    </head>
    <body>
      <main class="wrap">
        <section class="card">
          <h1>Your BMI Result</h1>

          <div class="result result--${category.className}">
            <p><strong>BMI:</strong> ${roundedBMI}</p>
            <p><strong>Category:</strong> ${category.text}</p>
          </div>

          <a class="btn" href="/">Calculate again</a>
        </section>
      </main>
    </body>
    </html>
  `);
});

// Start the server on port 3000
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
