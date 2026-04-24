import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.preprocessing import LabelEncoder
import joblib
import os

# Set seed for reproducibility
np.random.seed(42)

def generate_synthetic_data(n_samples=5000):
    data = []
    
    primary_goals = ["wealth", "security", "retirement", "family"]
    marital_statuses = ["single", "married", "divorced"]
    career_stages = ["early", "mid", "senior", "business"]
    
    for _ in range(n_samples):
        age = np.random.randint(18, 71)
        dependents = np.random.randint(0, 7)
        income = np.random.randint(20000, 500001)
        expenses = np.random.randint(10000, min(income, 300000))
        investments = np.random.randint(0, 5000001)
        debt_amount = np.random.randint(0, 3000001)
        emergency_fund = np.random.randint(0, 1000001)
        risk_tolerance = np.random.randint(1, 11)
        has_insurance = np.random.choice([True, False])
        primary_goal = np.random.choice(primary_goals)
        marital_status = np.random.choice(marital_statuses)
        career_stage = np.random.choice(career_stages)
        retirement_age = np.random.randint(45, 76)
        
        # Calculate savings
        savings = max(0, income - expenses)
        
        # Original Heuristic Logic for Persona
        scores = { 'conservative': 0, 'growth': 0, 'debt_reducer': 0, 'retirement': 0, 'high_risk': 0, 'family': 0 }
        
        if risk_tolerance <= 3: scores['conservative'] += 3
        if risk_tolerance >= 8: scores['high_risk'] += 3
        if risk_tolerance >= 5 and risk_tolerance <= 7: scores['growth'] += 2
        if debt_amount > income * 0.3: scores['debt_reducer'] += 4
        if age >= 50 or retirement_age - age <= 15: scores['retirement'] += 3
        if dependents >= 2: scores['family'] += 3
        
        if primary_goal == "wealth": scores['growth'] += 2
        if primary_goal == "security": scores['conservative'] += 2
        if primary_goal == "retirement": scores['retirement'] += 3
        if primary_goal == "family": scores['family'] += 3
        
        if age < 30 and risk_tolerance >= 6: scores['high_risk'] += 1
        if age > 40 and dependents > 0: scores['family'] += 1
        
        persona = max(scores, key=scores.get)
        
        # Original Heuristic Logic for Health Score
        sc = 0
        sr = savings / income if income > 0 else 0
        if sr >= 0.3: sc += 25
        elif sr >= 0.2: sc += 18
        elif sr >= 0.1: sc += 10
        else: sc += 3
        
        dr = debt_amount / (income * 12) if income > 0 else 0
        if dr < 0.1: sc += 25
        elif dr < 0.3: sc += 15
        elif dr < 0.5: sc += 8
        
        if has_insurance: sc += 20
        
        ir = investments / income if income > 0 else 0
        if ir > 2: sc += 15
        elif ir > 1: sc += 10
        elif ir > 0: sc += 5
        
        em = emergency_fund / expenses if expenses > 0 else 0
        if em >= 6: sc += 15
        elif em >= 3: sc += 8
        else: sc += 2
        
        health_score = min(100, sc)
        
        # Add some random noise to make it "advanced" ML
        # Persona noise (10% chance to switch to second best)
        if np.random.random() < 0.1:
            sorted_personas = sorted(scores.items(), key=lambda x: x[1], reverse=True)
            if len(sorted_personas) > 1:
                persona = sorted_personas[1][0]
        
        # Health score noise (+/- 5 points)
        health_score = max(0, min(100, health_score + np.random.randint(-5, 6)))
        
        data.append({
            'age': age,
            'dependents': dependents,
            'income': income,
            'expenses': expenses,
            'investments': investments,
            'debt_amount': debt_amount,
            'emergency_fund': emergency_fund,
            'risk_tolerance': risk_tolerance,
            'has_insurance': int(has_insurance),
            'primary_goal': primary_goal,
            'marital_status': marital_status,
            'career_stage': career_stage,
            'retirement_age': retirement_age,
            'persona': persona,
            'health_score': health_score
        })
        
    return pd.DataFrame(data)

def train():
    print("Generating synthetic data...")
    df = generate_synthetic_data(10000)
    
    # Encoding categorical variables
    le_goal = LabelEncoder()
    df['primary_goal_enc'] = le_goal.fit_transform(df['primary_goal'])
    
    le_marital = LabelEncoder()
    df['marital_status_enc'] = le_marital.fit_transform(df['marital_status'])
    
    le_career = LabelEncoder()
    df['career_stage_enc'] = le_career.fit_transform(df['career_stage'])
    
    # Save encoders
    joblib.dump(le_goal, 'backend/le_goal.joblib')
    joblib.dump(le_marital, 'backend/le_marital.joblib')
    joblib.dump(le_career, 'backend/le_career.joblib')
    
    X = df[['age', 'dependents', 'income', 'expenses', 'investments', 'debt_amount', 
          'emergency_fund', 'risk_tolerance', 'has_insurance', 'retirement_age',
          'primary_goal_enc', 'marital_status_enc', 'career_stage_enc']]
    
    # Train Persona Classifier
    print("Training Persona Classifier (Random Forest)...")
    y_persona = df['persona']
    clf = RandomForestClassifier(n_estimators=200, max_depth=15, random_state=42)
    clf.fit(X, y_persona)
    joblib.dump(clf, 'backend/persona_model.joblib')
    
    # Train Health Score Regressor
    print("Training Health Score Regressor (Random Forest)...")
    y_health = df['health_score']
    regr = RandomForestRegressor(n_estimators=200, max_depth=15, random_state=42)
    regr.fit(X, y_health)
    joblib.dump(regr, 'backend/health_model.joblib')
    
    print("Training complete. Models saved in 'backend/' directory.")

if __name__ == "__main__":
    train()
