# ============================================================
# app.py — MediFind Backend (Flask)
# ============================================================
# Flask is a lightweight Python web framework.
# It lets you create URL "routes" (like /search, /api/pharmacies)
# and return HTML pages or JSON data when those URLs are visited.
#
# HOW TO RUN IN VSCODE:
# 1. Open VSCode and open the medifind/ folder
# 2. Open a terminal: Terminal → New Terminal
# 3. Install dependencies:
#       pip install flask flask-cors
# 4. Run the server:
#       python app.py
# 5. Open your browser at: http://localhost:5000
# ============================================================

from flask import Flask, jsonify, request, render_template
from flask_cors import CORS   # Allows the frontend JS to talk to this backend
import json
import os

# ----- Create the Flask application -----
# __name__ tells Flask where to find templates and static files
app = Flask(__name__)
CORS(app)  # Enable Cross-Origin Resource Sharing (needed for JS fetch() calls)


# ============================================================
# DATABASE (Simulated with Python dictionaries/lists)
# ============================================================
# In a real app you'd use SQLite or PostgreSQL.
# Here we use plain Python lists so you can understand the structure
# without needing a database setup.
# Each pharmacy is a dictionary with key-value pairs.

PHARMACIES = [
    {
        "id": 1,
        "name": "HealthPlus Pharmacy",
        "address": "14 Marina Street, Lagos Island",
        "city": "Lagos",
        "phone": "+234 801 234 5678",
        "lat": 6.4541,
        "lng": 3.3947,
        "rating": 4.8,
        "open_now": True,
        "hours": "7am – 10pm",
        "drugs": [
            {"name": "Paracetamol", "brand": "Panadol", "price": 350, "in_stock": True},
            {"name": "Amoxicillin", "brand": "Amoxil", "price": 1200, "in_stock": True},
            {"name": "Metformin", "brand": "Glucophage", "price": 2100, "in_stock": True},
            {"name": "Ibuprofen", "brand": "Advil", "price": 800, "in_stock": False},
            {"name": "Omeprazole", "brand": "Losec", "price": 950, "in_stock": True},
            {"name": "Amlodipine", "brand": "Norvasc", "price": 1500, "in_stock": True},
        ]
    },
    {
        "id": 2,
        "name": "MedPlus Pharmacy",
        "address": "22 Allen Avenue, Ikeja",
        "city": "Lagos",
        "phone": "+234 802 345 6789",
        "lat": 6.6018,
        "lng": 3.3515,
        "rating": 4.5,
        "open_now": True,
        "hours": "8am – 9pm",
        "drugs": [
            {"name": "Paracetamol", "brand": "Emzor", "price": 250, "in_stock": True},
            {"name": "Ibuprofen", "brand": "Brufen", "price": 750, "in_stock": True},
            {"name": "Ciprofloxacin", "brand": "Cipro", "price": 1800, "in_stock": True},
            {"name": "Metformin", "brand": "Glucophage", "price": 2000, "in_stock": False},
            {"name": "Lisinopril", "brand": "Zestril", "price": 1300, "in_stock": True},
            {"name": "Artemether", "brand": "Coartem", "price": 3500, "in_stock": True},
        ]
    },
    {
        "id": 3,
        "name": "Alpha Pharmacy",
        "address": "5 Broad Street, Lagos",
        "city": "Lagos",
        "phone": "+234 803 456 7890",
        "lat": 6.4539,
        "lng": 3.3912,
        "rating": 4.2,
        "open_now": False,
        "hours": "9am – 8pm",
        "drugs": [
            {"name": "Amoxicillin", "brand": "Ampiclox", "price": 1100, "in_stock": True},
            {"name": "Omeprazole", "brand": "Omez", "price": 900, "in_stock": True},
            {"name": "Paracetamol", "brand": "Panadol", "price": 300, "in_stock": True},
            {"name": "Azithromycin", "brand": "Zithromax", "price": 2500, "in_stock": True},
            {"name": "Amlodipine", "brand": "Norvasc", "price": 1400, "in_stock": False},
            {"name": "Artemether", "brand": "Lonart", "price": 3200, "in_stock": True},
        ]
    },
    {
        "id": 4,
        "name": "Lifeline Pharmacy",
        "address": "88 Bode Thomas, Surulere",
        "city": "Lagos",
        "phone": "+234 804 567 8901",
        "lat": 6.5005,
        "lng": 3.3575,
        "rating": 4.6,
        "open_now": True,
        "hours": "7am – 11pm",
        "drugs": [
            {"name": "Ibuprofen", "brand": "Nurofen", "price": 900, "in_stock": True},
            {"name": "Ciprofloxacin", "brand": "Cifran", "price": 1700, "in_stock": True},
            {"name": "Lisinopril", "brand": "Zestril", "price": 1250, "in_stock": True},
            {"name": "Paracetamol", "brand": "Panadol Extra", "price": 400, "in_stock": True},
            {"name": "Metformin", "brand": "Glucophage", "price": 2200, "in_stock": True},
            {"name": "Azithromycin", "brand": "Zithromax", "price": 2400, "in_stock": False},
        ]
    },
    {
        "id": 5,
        "name": "Kingsway Pharmacy",
        "address": "3 Kingsway Road, Ikoyi",
        "city": "Lagos",
        "phone": "+234 805 678 9012",
        "lat": 6.4633,
        "lng": 3.4292,
        "rating": 4.9,
        "open_now": True,
        "hours": "8am – 10pm",
        "drugs": [
            {"name": "Amoxicillin", "brand": "Amoxil", "price": 1300, "in_stock": True},
            {"name": "Artemether", "brand": "Coartem", "price": 3600, "in_stock": True},
            {"name": "Omeprazole", "brand": "Prilosec", "price": 1100, "in_stock": True},
            {"name": "Amlodipine", "brand": "Norvasc", "price": 1600, "in_stock": True},
            {"name": "Ibuprofen", "brand": "Advil", "price": 850, "in_stock": True},
            {"name": "Ciprofloxacin", "brand": "Cipro", "price": 1900, "in_stock": True},
        ]
    },
]

# A flat list of all drug names (used for autocomplete suggestions)
ALL_DRUGS = sorted(set(
    drug["name"]
    for pharmacy in PHARMACIES
    for drug in pharmacy["drugs"]
))


# ============================================================
# ROUTES — URL endpoints Flask listens to
# ============================================================

# ----- Route 1: Home Page -----
# When user visits http://localhost:5000/
# Flask renders the index.html template from the /templates folder
@app.route("/")
def home():
    return render_template("index.html")


# ----- Route 2: Search API -----
# When JS calls: fetch("/api/search?drug=Paracetamol")
# Flask searches PHARMACIES and returns matching JSON
@app.route("/api/search")
def search():
    # request.args.get() reads URL query parameters
    # e.g. /api/search?drug=Paracetamol&city=Lagos
    drug_query = request.args.get("drug", "").strip().lower()
    city_filter = request.args.get("city", "").strip().lower()
    stock_only  = request.args.get("in_stock", "false").lower() == "true"

    if not drug_query:
        # jsonify() converts a Python dict/list into a JSON HTTP response
        return jsonify({"error": "Please provide a drug name"}), 400

    results = []

    # Loop through every pharmacy in our list
    for pharmacy in PHARMACIES:
        # Skip if city filter doesn't match
        if city_filter and pharmacy["city"].lower() != city_filter:
            continue

        # Loop through this pharmacy's drugs
        for drug in pharmacy["drugs"]:
            # Check if the drug name contains the search query
            if drug_query in drug["name"].lower():
                # Skip out-of-stock drugs if filter is active
                if stock_only and not drug["in_stock"]:
                    continue

                # Build the result object and add to results list
                results.append({
                    "pharmacy_id":   pharmacy["id"],
                    "pharmacy_name": pharmacy["name"],
                    "address":       pharmacy["address"],
                    "city":          pharmacy["city"],
                    "phone":         pharmacy["phone"],
                    "lat":           pharmacy["lat"],
                    "lng":           pharmacy["lng"],
                    "rating":        pharmacy["rating"],
                    "open_now":      pharmacy["open_now"],
                    "hours":         pharmacy["hours"],
                    "drug_name":     drug["name"],
                    "drug_brand":    drug["brand"],
                    "price":         drug["price"],
                    "in_stock":      drug["in_stock"],
                })

    # Sort results: in-stock first, then by rating descending
    results.sort(key=lambda x: (not x["in_stock"], -x["rating"]))

    return jsonify({"results": results, "count": len(results)})


# ----- Route 3: Drug Autocomplete -----
# Called by JS as the user types in the search box
# Returns a list of matching drug names
@app.route("/api/drugs/suggest")
def suggest_drugs():
    query = request.args.get("q", "").strip().lower()
    if not query:
        return jsonify([])

    # List comprehension: filter drug names that contain the query
    matches = [d for d in ALL_DRUGS if query in d.lower()]
    return jsonify(matches[:8])  # Return max 8 suggestions


# ----- Route 4: All Pharmacies -----
# Returns the full pharmacy list (without drug details) for the map
@app.route("/api/pharmacies")
def get_pharmacies():
    summary = [
        {
            "id":      p["id"],
            "name":    p["name"],
            "address": p["address"],
            "city":    p["city"],
            "phone":   p["phone"],
            "lat":     p["lat"],
            "lng":     p["lng"],
            "rating":  p["rating"],
            "open_now":p["open_now"],
            "hours":   p["hours"],
        }
        for p in PHARMACIES  # List comprehension — shorthand for a for loop
    ]
    return jsonify(summary)


# ----- Route 5: Single Pharmacy Detail -----
# e.g. /api/pharmacies/2 returns full info for pharmacy with id=2
@app.route("/api/pharmacies/<int:pharmacy_id>")
def get_pharmacy(pharmacy_id):
    # <int:pharmacy_id> is a URL variable — Flask converts it to an integer
    for p in PHARMACIES:
        if p["id"] == pharmacy_id:
            return jsonify(p)
    # If not found, return 404
    return jsonify({"error": "Pharmacy not found"}), 404


# ----- Route 6: Reserve a Drug -----
# Called when user clicks "Reserve" on a result card
# Accepts POST requests with JSON body
@app.route("/api/reserve", methods=["POST"])
def reserve():
    # request.get_json() parses the JSON body sent by the frontend
    data = request.get_json()

    name         = data.get("name", "")
    phone        = data.get("phone", "")
    drug_name    = data.get("drug_name", "")
    pharmacy_id  = data.get("pharmacy_id")

    if not all([name, phone, drug_name, pharmacy_id]):
        return jsonify({"error": "All fields are required"}), 400

    # In a real app you'd save this to a database and send an SMS
    # For now, we just return a success message
    reservation_code = f"MF-{pharmacy_id}{len(name)}{len(drug_name)}".upper()

    return jsonify({
        "success": True,
        "message": f"Reservation confirmed! Show code {reservation_code} at the pharmacy.",
        "code": reservation_code
    })


# ============================================================
# START THE SERVER
# ============================================================
# This block only runs when you execute: python app.py
# debug=True means Flask auto-reloads when you save changes
if __name__ == "__main__":
    app.run(debug=True, port=5000)