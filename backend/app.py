from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import os

app = Flask(__name__)
CORS(app)

# Load models and encoders
try:
    clf = joblib.load('backend/persona_model.joblib')
    regr = joblib.load('backend/health_model.joblib')
    le_goal = joblib.load('backend/le_goal.joblib')
    le_marital = joblib.load('backend/le_marital.joblib')
    le_career = joblib.load('backend/le_career.joblib')
    print("Models and encoders loaded successfully.")
except Exception as e:
    print(f"Error loading models: {e}")

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        print(f"Received prediction request for: {data.get('name', 'Unknown')}")
        
        # Prepare input data
        # We need to ensure we have all fields required by the model
        primary_goal_enc = le_goal.transform([data.get('primaryGoal', 'wealth')])[0]
        marital_status_enc = le_marital.transform([data.get('maritalStatus', 'single')])[0]
        career_stage_enc = le_career.transform([data.get('careerStage', 'mid')])[0]
        
        input_data = pd.DataFrame([{
            'age': data.get('age', 28),
            'dependents': data.get('dependents', 0),
            'income': data.get('income', 80000),
            'expenses': data.get('expenses', 50000),
            'investments': data.get('investments', 200000),
            'debt_amount': data.get('debtAmount', 100000),
            'emergency_fund': data.get('emergencyFund', 90000),
            'risk_tolerance': data.get('riskTolerance', 5),
            'has_insurance': 1 if data.get('hasInsurance', False) else 0,
            'retirement_age': data.get('retirementAge', 60),
            'primary_goal_enc': primary_goal_enc,
            'marital_status_enc': marital_status_enc,
            'career_stage_enc': career_stage_enc
        }])
        
        # Make predictions
        persona = clf.predict(input_data)[0]
        health_score = int(regr.predict(input_data)[0])
        
        # Log results
        print(f"Prediction result: Persona={persona}, Health Score={health_score}")
        
        return jsonify({
            'persona': persona,
            'healthScore': health_score,
            'status': 'success'
        })
        
    except Exception as e:
        print(f"Prediction error: {e}")
        return jsonify({
            'error': str(e),
            'status': 'error'
        }), 400
@app.route('/chat', methods=['POST'])
def chat():
    try:
        data = request.json
        msg = data.get('message', '').lower()
        persona = data.get('persona', 'growth')
        health = data.get('healthScore', 50)
        
        # Advisory Logic
        response = ""
        
        if "save" in msg or "savings" in msg:
            if persona == 'conservative':
                response = "For safety, prioritize your Emergency Fund first, then look at high-interest Savings Accounts or Liquid Funds. Aim for 6 months of expenses in reserve."
            elif persona == 'growth':
                response = "You should automate your savings into a monthly SIP. Even a small amount in Index Funds can build significant wealth over 10-15 years."
            else:
                response = f"With a health score of {health}, your focus should be on building a consistent 20% monthly savings rate before aggressive investing."
                
        elif "invest" in msg or "stock" in msg or "market" in msg:
            if persona == 'high_risk':
                response = "Given your high risk appetite, you could explore direct equity or aggressive hybrid funds. Keep a long-term horizon to ride out volatility."
            elif persona == 'conservative':
                response = "Stick to safe instruments like PPF, Gold ETFs, or Debt Mutual Funds. Avoid direct stocks unless you are prepared for price fluctuations."
            else:
                response = "Diversification is key! Consider a 60/40 Equity-to-Debt ratio based on your current profile. Large-cap mutual funds are a great starting point."

        elif "debt" in msg or "loan" in msg or "emi" in msg:
            if health < 40:
                response = "Your debt ratio is a bit high. Prioritize paying off credit cards or high-interest personal loans first using the 'Snowball' or 'Avalanche' method."
            else:
                response = "Your debt is manageable, but consider prepaying your home loan if you have extra surplus, or consolidate multiple loans to save on interest."

        elif "insurance" in msg or "protect" in msg or "cover" in msg:
            response = "Every solid plan needs protection. Ensure you have a Term Insurance (15x income) and a separate Health Insurance even if provided by your employer."

        else:
            persona_label = persona.replace('_', ' ').capitalize()
            response = f"As a {persona_label} with a {health}% health score, my main advice is to stay disciplined. Would you like to know more about saving, investing, or debt management?"

        return jsonify({
            'reply': response,
            'status': 'success'
        })
    except Exception as e:
        return jsonify({'error': str(e), 'status': 'error'}), 400


@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'online', 'model': 'RandomForest'})

if __name__ == '__main__':
    # Running on port 5000 by default
    app.run(host='0.0.0.0', port=5000, debug=True)
