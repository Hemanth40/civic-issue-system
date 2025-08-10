from datetime import datetime
from bson import ObjectId

class User:
    def __init__(self, email, password_hash, name, phone, role='citizen', department=None):
        self.email = email
        self.password_hash = password_hash
        self.name = name
        self.phone = phone
        self.role = role  # citizen, department_admin, department_staff
        self.department = department  # MCC, CESC, PWD
        self.is_active = True
        self.created_at = datetime.utcnow()
        self.last_login = datetime.utcnow()

    def to_dict(self):
        return {
            'id': str(self._id) if hasattr(self, '_id') else None,
            'email': self.email,
            'name': self.name,
            'phone': self.phone,
            'role': self.role,
            'department': self.department,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat(),
            'last_login': self.last_login.isoformat()
        }

class Issue:
    def __init__(self, title, description, category, department, location, reported_by, images=None, priority='medium'):
        self.title = title
        self.description = description
        self.category = category
        self.department = department
        self.location = location
        self.images = images or []
        self.priority = priority
        self.status = 'pending'
        self.reported_by = reported_by
        self.assigned_to = None
        self.created_at = datetime.utcnow()
        self.updated_at = datetime.utcnow()

    def to_dict(self):
        return {
            'id': str(self._id) if hasattr(self, '_id') else None,
            'title': self.title,
            'description': self.description,
            'category': self.category,
            'department': self.department,
            'location': self.location,
            'images': self.images,
            'priority': self.priority,
            'status': self.status,
            'reported_by': str(self.reported_by),
            'assigned_to': str(self.assigned_to) if self.assigned_to else None,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }
