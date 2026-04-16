#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime, timedelta

class StudyPlannerAPITester:
    def __init__(self, base_url="https://smart-planner-dash-2.preview.emergentagent.com"):
        self.base_url = base_url
        self.session = requests.Session()
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def test_health_check(self):
        """Test health endpoint"""
        try:
            response = self.session.get(f"{self.base_url}/api/health", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}, Response: {response.text[:100]}"
            self.log_test("Health Check", success, details)
            return success
        except Exception as e:
            self.log_test("Health Check", False, str(e))
            return False

    def test_admin_login(self):
        """Test admin login with seeded credentials"""
        try:
            login_data = {
                "email": "admin@studyplanner.com",
                "password": "Admin@123"
            }
            response = self.session.post(
                f"{self.base_url}/api/auth/login",
                json=login_data,
                timeout=10
            )
            
            success = response.status_code == 200
            if success:
                user_data = response.json()
                success = user_data.get('email') == 'admin@studyplanner.com'
                details = f"Logged in as: {user_data.get('name', 'Unknown')}"
            else:
                details = f"Status: {response.status_code}, Response: {response.text[:200]}"
            
            self.log_test("Admin Login", success, details)
            return success
        except Exception as e:
            self.log_test("Admin Login", False, str(e))
            return False

    def test_user_registration(self):
        """Test user registration"""
        try:
            timestamp = datetime.now().strftime("%H%M%S")
            register_data = {
                "name": f"Test User {timestamp}",
                "email": f"testuser{timestamp}@example.com",
                "password": "TestPass123!"
            }
            
            response = self.session.post(
                f"{self.base_url}/api/auth/register",
                json=register_data,
                timeout=10
            )
            
            success = response.status_code == 201
            if success:
                user_data = response.json()
                success = user_data.get('email') == register_data['email']
                details = f"Registered user: {user_data.get('name')}"
            else:
                details = f"Status: {response.status_code}, Response: {response.text[:200]}"
            
            self.log_test("User Registration", success, details)
            return success
        except Exception as e:
            self.log_test("User Registration", False, str(e))
            return False

    def test_get_profile(self):
        """Test get user profile"""
        try:
            response = self.session.get(f"{self.base_url}/api/user/profile", timeout=10)
            success = response.status_code == 200
            if success:
                profile = response.json()
                success = 'name' in profile and 'email' in profile
                details = f"Profile: {profile.get('name')} ({profile.get('email')})"
            else:
                details = f"Status: {response.status_code}, Response: {response.text[:200]}"
            
            self.log_test("Get Profile", success, details)
            return success
        except Exception as e:
            self.log_test("Get Profile", False, str(e))
            return False

    def test_task_operations(self):
        """Test task CRUD operations"""
        task_id = None
        
        # Create task
        try:
            task_data = {
                "title": "Test Task",
                "subject": "Mathematics",
                "description": "Test task description",
                "dueDate": (datetime.now() + timedelta(days=7)).isoformat(),
                "priority": "high"
            }
            
            response = self.session.post(
                f"{self.base_url}/api/tasks",
                json=task_data,
                timeout=10
            )
            
            success = response.status_code == 201
            if success:
                task = response.json()
                task_id = task.get('_id')
                success = task.get('title') == task_data['title']
                details = f"Created task: {task.get('title')}"
            else:
                details = f"Status: {response.status_code}, Response: {response.text[:200]}"
            
            self.log_test("Create Task", success, details)
        except Exception as e:
            self.log_test("Create Task", False, str(e))
            return False

        # Get tasks
        try:
            response = self.session.get(f"{self.base_url}/api/tasks", timeout=10)
            success = response.status_code == 200
            if success:
                tasks = response.json()
                success = isinstance(tasks, list)
                details = f"Retrieved {len(tasks)} tasks"
            else:
                details = f"Status: {response.status_code}, Response: {response.text[:200]}"
            
            self.log_test("Get Tasks", success, details)
        except Exception as e:
            self.log_test("Get Tasks", False, str(e))

        # Update task
        if task_id:
            try:
                update_data = {"completed": True}
                response = self.session.put(
                    f"{self.base_url}/api/tasks/{task_id}",
                    json=update_data,
                    timeout=10
                )
                
                success = response.status_code == 200
                if success:
                    updated_task = response.json()
                    success = updated_task.get('completed') == True
                    details = f"Updated task completion status"
                else:
                    details = f"Status: {response.status_code}, Response: {response.text[:200]}"
                
                self.log_test("Update Task", success, details)
            except Exception as e:
                self.log_test("Update Task", False, str(e))

        # Delete task
        if task_id:
            try:
                response = self.session.delete(f"{self.base_url}/api/tasks/{task_id}", timeout=10)
                success = response.status_code == 200
                details = f"Status: {response.status_code}"
                self.log_test("Delete Task", success, details)
            except Exception as e:
                self.log_test("Delete Task", False, str(e))

        return True

    def test_note_operations(self):
        """Test note CRUD operations"""
        note_id = None
        
        # Create note
        try:
            note_data = {
                "title": "Test Note",
                "content": "This is a test note content"
            }
            
            response = self.session.post(
                f"{self.base_url}/api/notes",
                json=note_data,
                timeout=10
            )
            
            success = response.status_code == 201
            if success:
                note = response.json()
                note_id = note.get('_id')
                success = note.get('title') == note_data['title']
                details = f"Created note: {note.get('title')}"
            else:
                details = f"Status: {response.status_code}, Response: {response.text[:200]}"
            
            self.log_test("Create Note", success, details)
        except Exception as e:
            self.log_test("Create Note", False, str(e))
            return False

        # Get notes
        try:
            response = self.session.get(f"{self.base_url}/api/notes", timeout=10)
            success = response.status_code == 200
            if success:
                notes = response.json()
                success = isinstance(notes, list)
                details = f"Retrieved {len(notes)} notes"
            else:
                details = f"Status: {response.status_code}, Response: {response.text[:200]}"
            
            self.log_test("Get Notes", success, details)
        except Exception as e:
            self.log_test("Get Notes", False, str(e))

        # Update note
        if note_id:
            try:
                update_data = {"content": "Updated note content"}
                response = self.session.put(
                    f"{self.base_url}/api/notes/{note_id}",
                    json=update_data,
                    timeout=10
                )
                
                success = response.status_code == 200
                if success:
                    updated_note = response.json()
                    success = "Updated" in updated_note.get('content', '')
                    details = f"Updated note content"
                else:
                    details = f"Status: {response.status_code}, Response: {response.text[:200]}"
                
                self.log_test("Update Note", success, details)
            except Exception as e:
                self.log_test("Update Note", False, str(e))

        # Delete note
        if note_id:
            try:
                response = self.session.delete(f"{self.base_url}/api/notes/{note_id}", timeout=10)
                success = response.status_code == 200
                details = f"Status: {response.status_code}"
                self.log_test("Delete Note", success, details)
            except Exception as e:
                self.log_test("Delete Note", False, str(e))

        return True

    def test_logout(self):
        """Test logout"""
        try:
            response = self.session.post(f"{self.base_url}/api/auth/logout", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            self.log_test("Logout", success, details)
            return success
        except Exception as e:
            self.log_test("Logout", False, str(e))
            return False

    def run_all_tests(self):
        """Run all backend API tests"""
        print("🚀 Starting Smart Study Planner API Tests")
        print("=" * 50)
        
        # Test health check first
        if not self.test_health_check():
            print("❌ Health check failed - server may be down")
            return False
        
        # Test admin login
        if not self.test_admin_login():
            print("❌ Admin login failed - cannot proceed with authenticated tests")
            return False
        
        # Test authenticated endpoints
        self.test_get_profile()
        self.test_task_operations()
        self.test_note_operations()
        
        # Test logout
        self.test_logout()
        
        # Test user registration (after logout)
        self.test_user_registration()
        
        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return True
        else:
            print("⚠️  Some tests failed")
            return False

def main():
    tester = StudyPlannerAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())