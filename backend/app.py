from flask import Flask, request, jsonify, session
from flask_pymongo import PyMongo
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime
from bson import ObjectId
import os

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-here'
app.config['MONGO_URI'] = 'mongodb://localhost:27017/civic_issues'
app.config['MONGO_DBNAME'] = 'civic_issues'
# Fix CORS to allow frontend origin and preflight requests
CORS(app, origins=['http://localhost:3000'], supports_credentials=True, allow_headers=["Content-Type", "Authorization"], methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])

# Initialize MongoDB
mongo = PyMongo(app)

# Collections
users_collection = mongo.db.users
issues_collection = mongo.db.issues

# Department mapping
DEPARTMENT_CATEGORIES = {
    'Road Issues': 'PWD',
    'Street Lights': 'CESC',
    'Water Supply': 'MCC',
    'Waste Management': 'MCC',
    'Drainage Issues': 'MCC',
    'Public Infrastructure': 'PWD'
}

# User registration
@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    
    # Check if user exists
    if users_collection.find_one({'email': data['email']}):
        return jsonify({'error': 'Email already registered'}), 400
    
    # Create new user
    user_data = {
        'email': data['email'],
        'password_hash': generate_password_hash(data['password']),
        'name': data['name'],
        'phone': data['phone'],
        'role': 'citizen',
        'department': None,
        'is_active': True,
        'created_at': datetime.utcnow(),
        'last_login': datetime.utcnow()
    }
    
    result = users_collection.insert_one(user_data)
    user_data['_id'] = str(result.inserted_id)
    
    return jsonify({
        'message': 'User registered successfully',
        'user': {
            'id': str(result.inserted_id),
            'email': user_data['email'],
            'name': user_data['name'],
            'role': user_data['role']
        }
    }), 201

# User login
@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    user = users_collection.find_one({'email': data['email']})
    
    if not user or not check_password_hash(user['password_hash'], data['password']):
        return jsonify({'error': 'Invalid credentials'}), 401
    
    if not user.get('is_active', True):
        return jsonify({'error': 'Account is deactivated'}), 401
    
    # Update last login
    users_collection.update_one(
        {'_id': user['_id']},
        {'$set': {'last_login': datetime.utcnow()}}
    )
    
    return jsonify({
        'message': 'Login successful',
        'user': {
            'id': str(user['_id']),
            'email': user['email'],
            'name': user['name'],
            'role': user['role'],
            'department': user.get('department')
        }
    })

# Report issue
@app.route('/api/issues', methods=['POST'])
def report_issue():
    data = request.get_json()
    
    # Auto-assign department based on category
    department = DEPARTMENT_CATEGORIES.get(data['category'], 'MCC')
    
    issue_data = {
        'title': data['title'],
        'description': data['description'],
        'category': data['category'],
        'department': department,
        'location': data['location'],
        'images': data.get('images', []),
        'priority': data.get('priority', 'medium'),
        'status': 'pending',
        'reported_by': data['reported_by'],
        'assigned_to': None,
        'created_at': datetime.utcnow(),
        'updated_at': datetime.utcnow()
    }
    
    result = issues_collection.insert_one(issue_data)
    issue_data['_id'] = str(result.inserted_id)
    
    return jsonify({
        'message': 'Issue reported successfully',
        'issue': issue_data
    }), 201

# Get issues for department
@app.route('/api/department/issues', methods=['GET'])
def get_department_issues():
    department = request.args.get('department')
    
    if not department:
        return jsonify({'error': 'Department required'}), 400
    
    issues = list(issues_collection.find({'department': department}))
    
    # Convert ObjectId to string
    for issue in issues:
        issue['_id'] = str(issue['_id'])
        issue['reported_by'] = str(issue['reported_by'])
    
    return jsonify({'issues': issues})

# Get all issues (for citizens)
@app.route('/api/issues', methods=['GET'])
def get_all_issues():
    issues = list(issues_collection.find())
    
    for issue in issues:
        issue['_id'] = str(issue['_id'])
        issue['reported_by'] = str(issue['reported_by'])
    
    return jsonify({'issues': issues})

# Get issues by user
@app.route('/api/user/<user_id>/issues', methods=['GET'])
def get_user_issues(user_id):
    issues = list(issues_collection.find({'reported_by': user_id}))
    
    for issue in issues:
        issue['_id'] = str(issue['_id'])
        issue['reported_by'] = str(issue['reported_by'])
    
    return jsonify({'issues': issues})

# Update issue status
@app.route('/api/issues/<issue_id>/status', methods=['PUT'])
def update_issue_status(issue_id):
    data = request.get_json()
    
    try:
        result = issues_collection.update_one(
            {'_id': ObjectId(issue_id)},
            {
                '$set': {
                    'status': data['status'],
                    'updated_at': datetime.utcnow()
                }
            }
        )
        
        if result.matched_count == 0:
            return jsonify({'error': 'Issue not found'}), 404
        
        return jsonify({'message': 'Issue status updated successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 400

# Get single issue
@app.route('/api/issues/<issue_id>', methods=['GET'])
def get_issue(issue_id):
    try:
        issue = issues_collection.find_one({'_id': ObjectId(issue_id)})
        if not issue:
            return jsonify({'error': 'Issue not found'}), 404
        
        issue['_id'] = str(issue['_id'])
        issue['reported_by'] = str(issue['reported_by'])
        
        return jsonify({'issue': issue})
    except Exception as e:
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    app.run(debug=True, port=5000)
