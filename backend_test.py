#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for HTML Learning Hub
Tests all authentication, lesson management, progress tracking, and admin endpoints
"""

import requests
import json
import time
import uuid
import os
from datetime import datetime

# Get base URL from environment
BASE_URL = "https://webdev-learning-hub.preview.emergentagent.com/api"

class HTMLLearningHubTester:
    def __init__(self):
        self.base_url = BASE_URL
        self.admin_token = None
        self.user_token = None
        self.test_user_id = None
        self.test_lesson_id = None
        self.results = {
            "total_tests": 0,
            "passed": 0,
            "failed": 0,
            "errors": []
        }
        
    def log_result(self, test_name, success, message=""):
        """Log test results"""
        self.results["total_tests"] += 1
        if success:
            self.results["passed"] += 1
            print(f"✅ {test_name}: PASSED {message}")
        else:
            self.results["failed"] += 1
            self.results["errors"].append(f"{test_name}: {message}")
            print(f"❌ {test_name}: FAILED {message}")
    
    def make_request(self, method, endpoint, data=None, headers=None):
        """Make HTTP request with error handling"""
        url = f"{self.base_url}{endpoint}"
        try:
            if method == "GET":
                response = requests.get(url, headers=headers, timeout=15)
            elif method == "POST":
                response = requests.post(url, json=data, headers=headers, timeout=15)
            elif method == "PUT":
                response = requests.put(url, json=data, headers=headers, timeout=15)
            elif method == "DELETE":
                response = requests.delete(url, headers=headers, timeout=15)
            
            return response
        except requests.exceptions.Timeout:
            print(f"Request timeout for {method} {url}")
            return None
        except requests.exceptions.ConnectionError:
            print(f"Connection error for {method} {url}")
            return None
        except requests.exceptions.RequestException as e:
            print(f"Request error for {method} {url}: {e}")
            return None
    
    def test_api_root(self):
        """Test API root endpoint"""
        print("\n=== Testing API Root Endpoint ===")
        
        response = self.make_request("GET", "/")
        if response and response.status_code == 200:
            data = response.json()
            if "message" in data and "HTML Learning Hub API" in data["message"]:
                self.log_result("API Root", True, "API is accessible")
                return True
            else:
                self.log_result("API Root", False, f"Unexpected response: {data}")
        else:
            status = response.status_code if response else "No response"
            self.log_result("API Root", False, f"Status: {status}")
        return False
    
    def test_user_registration(self):
        """Test user registration with bcrypt password hashing"""
        print("\n=== Testing User Registration ===")
        
        # Generate unique test user
        timestamp = int(time.time())
        test_username = f"testuser_{timestamp}"
        test_email = f"test_{timestamp}@example.com"
        test_password = "SecurePassword123!"
        
        user_data = {
            "username": test_username,
            "email": test_email,
            "password": test_password
        }
        
        response = self.make_request("POST", "/auth/register", user_data)
        
        if response and response.status_code == 200:
            data = response.json()
            if data.get("success") and "token" in data and "user" in data:
                self.user_token = data["token"]
                self.test_user_id = data["user"]["id"]
                # Verify password is not in response
                if "password" not in data["user"]:
                    self.log_result("User Registration", True, f"User {test_username} created with JWT token")
                    return True
                else:
                    self.log_result("User Registration", False, "Password exposed in response")
            else:
                self.log_result("User Registration", False, f"Registration failed: {data}")
        else:
            status = response.status_code if response else "No response"
            text = response.text if response else "No response"
            self.log_result("User Registration", False, f"Status: {status}, Response: {text}")
        
        return False
    
    def test_admin_registration(self):
        """Test admin account registration (Bekzod user)"""
        print("\n=== Testing Admin Account Registration ===")
        
        admin_data = {
            "username": "Bekzod",
            "email": "bekzod@admin.com",
            "password": "259148637"
        }
        
        response = self.make_request("POST", "/auth/register", admin_data)
        
        if response and response.status_code == 200:
            data = response.json()
            if data.get("success") and data["user"]["role"] == "admin":
                self.admin_token = data["token"]
                self.log_result("Admin Registration", True, "Admin account created with admin role")
                return True
            else:
                self.log_result("Admin Registration", False, f"Admin role not assigned: {data}")
        elif response and response.status_code == 400:
            # Admin already exists, try login instead
            data = response.json()
            if "already exists" in data.get("message", ""):
                self.log_result("Admin Registration", True, "Admin already exists, proceeding to login")
                return self.test_admin_login()
            else:
                self.log_result("Admin Registration", False, f"Registration failed: {data}")
        else:
            status = response.status_code if response else "No response"
            self.log_result("Admin Registration", False, f"Status: {status}")
        
        return False
    
    def test_admin_login(self):
        """Test admin login"""
        print("\n=== Testing Admin Login ===")
        
        login_data = {
            "username": "Bekzod",
            "password": "259148637"
        }
        
        response = self.make_request("POST", "/auth/login", login_data)
        
        if response and response.status_code == 200:
            data = response.json()
            if data.get("success") and "token" in data:
                self.admin_token = data["token"]
                if data["user"]["role"] == "admin":
                    self.log_result("Admin Login", True, "Admin login successful with admin role")
                    return True
                else:
                    self.log_result("Admin Login", False, f"User role is not admin: {data['user']['role']}")
            else:
                self.log_result("Admin Login", False, f"Login failed: {data}")
        else:
            status = response.status_code if response else "No response"
            self.log_result("Admin Login", False, f"Status: {status}")
        
        return False
    
    def test_user_login(self):
        """Test user login with JWT token generation"""
        print("\n=== Testing User Login ===")
        
        if not self.test_user_id:
            self.log_result("User Login", False, "No test user available")
            return False
        
        # We need to create a new user for login test since we don't store the password
        timestamp = int(time.time())
        test_username = f"loginuser_{timestamp}"
        test_email = f"login_{timestamp}@example.com"
        test_password = "LoginPassword123!"
        
        # First register
        user_data = {
            "username": test_username,
            "email": test_email,
            "password": test_password
        }
        
        reg_response = self.make_request("POST", "/auth/register", user_data)
        if not reg_response or reg_response.status_code != 200:
            self.log_result("User Login", False, "Could not create test user for login")
            return False
        
        # Now test login
        login_data = {
            "username": test_username,
            "password": test_password
        }
        
        response = self.make_request("POST", "/auth/login", login_data)
        
        if response and response.status_code == 200:
            data = response.json()
            if data.get("success") and "token" in data:
                # Verify JWT token structure
                token_parts = data["token"].split(".")
                if len(token_parts) == 3:
                    self.log_result("User Login", True, "Login successful with valid JWT token")
                    return True
                else:
                    self.log_result("User Login", False, "Invalid JWT token format")
            else:
                self.log_result("User Login", False, f"Login failed: {data}")
        else:
            status = response.status_code if response else "No response"
            self.log_result("User Login", False, f"Status: {status}")
        
        return False
    
    def test_invalid_login(self):
        """Test login with invalid credentials"""
        print("\n=== Testing Invalid Login ===")
        
        login_data = {
            "username": "nonexistent",
            "password": "wrongpassword"
        }
        
        response = self.make_request("POST", "/auth/login", login_data)
        
        if response and response.status_code == 401:
            data = response.json()
            if not data.get("success") and "Invalid credentials" in data.get("message", ""):
                self.log_result("Invalid Login", True, "Correctly rejected invalid credentials")
                return True
            else:
                self.log_result("Invalid Login", False, f"Unexpected response: {data}")
        else:
            status = response.status_code if response else "No response"
            self.log_result("Invalid Login", False, f"Expected 401, got: {status}")
        
        return False
    
    def test_get_lessons_public(self):
        """Test fetching lessons (public endpoint)"""
        print("\n=== Testing Get Lessons (Public) ===")
        
        response = self.make_request("GET", "/lessons")
        
        if response and response.status_code == 200:
            data = response.json()
            if data.get("success") and "lessons" in data:
                lessons = data["lessons"]
                self.log_result("Get Lessons Public", True, f"Retrieved {len(lessons)} lessons")
                return True
            else:
                self.log_result("Get Lessons Public", False, f"Unexpected response: {data}")
        else:
            status = response.status_code if response else "No response"
            self.log_result("Get Lessons Public", False, f"Status: {status}")
        
        return False
    
    def test_create_lesson_admin(self):
        """Test creating lesson (admin only)"""
        print("\n=== Testing Create Lesson (Admin Only) ===")
        
        if not self.admin_token:
            self.log_result("Create Lesson Admin", False, "No admin token available")
            return False
        
        lesson_data = {
            "title": "Test HTML Lesson",
            "content": "This is a test lesson about HTML basics.",
            "description": "Learn the fundamentals of HTML",
            "order": 999,
            "difficulty": "beginner",
            "htmlExample": "<h1>Hello World</h1>",
            "challenge": {
                "question": "Create a heading",
                "expectedOutput": "<h1>Test</h1>"
            }
        }
        
        headers = {"Authorization": f"Bearer {self.admin_token}"}
        response = self.make_request("POST", "/lessons", lesson_data, headers)
        
        if response and response.status_code == 200:
            data = response.json()
            if data.get("success") and "lesson" in data:
                self.test_lesson_id = data["lesson"]["id"]
                self.log_result("Create Lesson Admin", True, f"Lesson created with ID: {self.test_lesson_id}")
                return True
            else:
                self.log_result("Create Lesson Admin", False, f"Lesson creation failed: {data}")
        else:
            status = response.status_code if response else "No response"
            text = response.text if response else "No response"
            self.log_result("Create Lesson Admin", False, f"Status: {status}, Response: {text}")
        
        return False
    
    def test_create_lesson_unauthorized(self):
        """Test creating lesson without admin token"""
        print("\n=== Testing Create Lesson (Unauthorized) ===")
        
        lesson_data = {
            "title": "Unauthorized Lesson",
            "content": "This should fail",
            "order": 1000
        }
        
        # Test without token
        response = self.make_request("POST", "/lessons", lesson_data)
        
        if response and response.status_code == 403:
            data = response.json()
            if not data.get("success") and "Unauthorized" in data.get("message", ""):
                self.log_result("Create Lesson Unauthorized", True, "Correctly rejected unauthorized request")
                return True
            else:
                self.log_result("Create Lesson Unauthorized", False, f"Unexpected response: {data}")
        else:
            status = response.status_code if response else "No response"
            self.log_result("Create Lesson Unauthorized", False, f"Expected 403, got: {status}")
        
        return False
    
    def test_get_specific_lesson(self):
        """Test getting specific lesson by ID"""
        print("\n=== Testing Get Specific Lesson ===")
        
        if not self.test_lesson_id:
            self.log_result("Get Specific Lesson", False, "No test lesson ID available")
            return False
        
        response = self.make_request("GET", f"/lessons/{self.test_lesson_id}")
        
        if response and response.status_code == 200:
            data = response.json()
            if data.get("success") and "lesson" in data:
                lesson = data["lesson"]
                if lesson["id"] == self.test_lesson_id:
                    self.log_result("Get Specific Lesson", True, f"Retrieved lesson: {lesson['title']}")
                    return True
                else:
                    self.log_result("Get Specific Lesson", False, "Lesson ID mismatch")
            else:
                self.log_result("Get Specific Lesson", False, f"Unexpected response: {data}")
        else:
            status = response.status_code if response else "No response"
            self.log_result("Get Specific Lesson", False, f"Status: {status}")
        
        return False
    
    def test_get_user_progress(self):
        """Test getting user progress (authenticated)"""
        print("\n=== Testing Get User Progress ===")
        
        if not self.user_token:
            self.log_result("Get User Progress", False, "No user token available")
            return False
        
        headers = {"Authorization": f"Bearer {self.user_token}"}
        response = self.make_request("GET", "/progress", headers=headers)
        
        if response and response.status_code == 200:
            data = response.json()
            if data.get("success") and "progress" in data:
                progress = data["progress"]
                expected_fields = ["completedLessons", "currentLesson", "totalScore"]
                if all(field in progress for field in expected_fields):
                    self.log_result("Get User Progress", True, f"Progress retrieved: {progress}")
                    return True
                else:
                    self.log_result("Get User Progress", False, f"Missing progress fields: {progress}")
            else:
                self.log_result("Get User Progress", False, f"Unexpected response: {data}")
        else:
            status = response.status_code if response else "No response"
            self.log_result("Get User Progress", False, f"Status: {status}")
        
        return False
    
    def test_update_user_progress(self):
        """Test updating user progress (authenticated)"""
        print("\n=== Testing Update User Progress ===")
        
        if not self.user_token or not self.test_lesson_id:
            self.log_result("Update User Progress", False, "Missing user token or lesson ID")
            return False
        
        progress_data = {
            "lessonId": self.test_lesson_id,
            "score": 25,
            "nextLesson": 2
        }
        
        headers = {"Authorization": f"Bearer {self.user_token}"}
        response = self.make_request("POST", "/progress", progress_data, headers)
        
        if response and response.status_code == 200:
            data = response.json()
            if data.get("success") and "Progress updated" in data.get("message", ""):
                self.log_result("Update User Progress", True, "Progress updated successfully")
                return True
            else:
                self.log_result("Update User Progress", False, f"Update failed: {data}")
        else:
            status = response.status_code if response else "No response"
            self.log_result("Update User Progress", False, f"Status: {status}")
        
        return False
    
    def test_html_compiler(self):
        """Test HTML compiler endpoint"""
        print("\n=== Testing HTML Compiler ===")
        
        html_data = {
            "html": "<h1>Hello World</h1><p>This is a test HTML code.</p>"
        }
        
        response = self.make_request("POST", "/execute-html", html_data)
        
        if response and response.status_code == 200:
            data = response.json()
            if data.get("success") and "html" in data and "timestamp" in data:
                if data["html"] == html_data["html"]:
                    self.log_result("HTML Compiler", True, "HTML code processed successfully")
                    return True
                else:
                    self.log_result("HTML Compiler", False, "HTML code modified unexpectedly")
            else:
                self.log_result("HTML Compiler", False, f"Unexpected response: {data}")
        else:
            status = response.status_code if response else "No response"
            self.log_result("HTML Compiler", False, f"Status: {status}")
        
        return False
    
    def test_admin_users_endpoint(self):
        """Test admin user management endpoint"""
        print("\n=== Testing Admin Users Endpoint ===")
        
        if not self.admin_token:
            self.log_result("Admin Users Endpoint", False, "No admin token available")
            return False
        
        headers = {"Authorization": f"Bearer {self.admin_token}"}
        response = self.make_request("GET", "/admin/users", headers=headers)
        
        if response and response.status_code == 200:
            data = response.json()
            if data.get("success") and "users" in data:
                users = data["users"]
                # Verify no passwords are exposed
                password_exposed = any("password" in user for user in users)
                if not password_exposed and len(users) > 0:
                    self.log_result("Admin Users Endpoint", True, f"Retrieved {len(users)} users without passwords")
                    return True
                elif password_exposed:
                    self.log_result("Admin Users Endpoint", False, "Passwords exposed in user data")
                else:
                    self.log_result("Admin Users Endpoint", True, "No users found (empty database)")
                    return True
            else:
                self.log_result("Admin Users Endpoint", False, f"Unexpected response: {data}")
        else:
            status = response.status_code if response else "No response"
            self.log_result("Admin Users Endpoint", False, f"Status: {status}")
        
        return False
    
    def test_admin_users_unauthorized(self):
        """Test admin endpoint with regular user token"""
        print("\n=== Testing Admin Users (Unauthorized) ===")
        
        if not self.user_token:
            self.log_result("Admin Users Unauthorized", False, "No user token available")
            return False
        
        headers = {"Authorization": f"Bearer {self.user_token}"}
        response = self.make_request("GET", "/admin/users", headers=headers)
        
        if response and response.status_code == 403:
            data = response.json()
            if not data.get("success") and "Unauthorized" in data.get("message", ""):
                self.log_result("Admin Users Unauthorized", True, "Correctly rejected non-admin user")
                return True
            else:
                self.log_result("Admin Users Unauthorized", False, f"Unexpected response: {data}")
        else:
            status = response.status_code if response else "No response"
            self.log_result("Admin Users Unauthorized", False, f"Expected 403, got: {status}")
        
        return False
    
    def test_cors_headers(self):
        """Test CORS headers"""
        print("\n=== Testing CORS Headers ===")
        
        response = self.make_request("GET", "/")
        
        if response:
            cors_headers = [
                "Access-Control-Allow-Origin",
                "Access-Control-Allow-Methods",
                "Access-Control-Allow-Headers"
            ]
            
            missing_headers = []
            for header in cors_headers:
                if header not in response.headers:
                    missing_headers.append(header)
            
            if not missing_headers:
                self.log_result("CORS Headers", True, "All required CORS headers present")
                return True
            else:
                self.log_result("CORS Headers", False, f"Missing headers: {missing_headers}")
        else:
            self.log_result("CORS Headers", False, "No response to check headers")
        
        return False
    
    def test_mongodb_connection(self):
        """Test MongoDB connection by checking if data persists"""
        print("\n=== Testing MongoDB Connection ===")
        
        # This is tested implicitly through user registration and data retrieval
        # If we can register users and fetch them, MongoDB is working
        if self.test_user_id and self.admin_token:
            headers = {"Authorization": f"Bearer {self.admin_token}"}
            response = self.make_request("GET", "/admin/users", headers=headers)
            
            if response and response.status_code == 200:
                data = response.json()
                users = data.get("users", [])
                # Check if our test user exists
                test_user_exists = any(user["id"] == self.test_user_id for user in users)
                if test_user_exists:
                    self.log_result("MongoDB Connection", True, "Data persistence confirmed")
                    return True
                else:
                    self.log_result("MongoDB Connection", False, "Test user not found in database")
            else:
                self.log_result("MongoDB Connection", False, "Could not retrieve users from database")
        else:
            self.log_result("MongoDB Connection", False, "No test data available")
        
        return False
    
    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting Comprehensive Backend API Testing for HTML Learning Hub")
        print(f"Base URL: {self.base_url}")
        print("=" * 80)
        
        # Test sequence - ensure admin login happens before admin tests
        tests = [
            self.test_api_root,
            self.test_user_registration,
            self.test_admin_registration,  # This will call admin_login if needed
            self.test_user_login,
            self.test_invalid_login,
            self.test_get_lessons_public,
            self.test_create_lesson_unauthorized,
            self.test_create_lesson_admin,  # Moved after admin registration
            self.test_get_specific_lesson,
            self.test_get_user_progress,
            self.test_update_user_progress,
            self.test_html_compiler,
            self.test_admin_users_unauthorized,
            self.test_admin_users_endpoint,  # Moved after admin registration
            self.test_cors_headers,
            self.test_mongodb_connection
        ]
        
        for test in tests:
            try:
                test()
                time.sleep(0.5)  # Small delay between tests
            except Exception as e:
                self.log_result(test.__name__, False, f"Exception: {str(e)}")
        
        # Print summary
        print("\n" + "=" * 80)
        print("🏁 BACKEND TESTING SUMMARY")
        print("=" * 80)
        print(f"Total Tests: {self.results['total_tests']}")
        print(f"✅ Passed: {self.results['passed']}")
        print(f"❌ Failed: {self.results['failed']}")
        
        if self.results['errors']:
            print("\n🔍 FAILED TESTS:")
            for error in self.results['errors']:
                print(f"  • {error}")
        
        success_rate = (self.results['passed'] / self.results['total_tests']) * 100 if self.results['total_tests'] > 0 else 0
        print(f"\n📊 Success Rate: {success_rate:.1f}%")
        
        if success_rate >= 90:
            print("🎉 EXCELLENT: Backend API is working very well!")
        elif success_rate >= 75:
            print("✅ GOOD: Backend API is mostly functional with minor issues")
        elif success_rate >= 50:
            print("⚠️  MODERATE: Backend API has significant issues that need attention")
        else:
            print("🚨 CRITICAL: Backend API has major problems requiring immediate fixes")
        
        return success_rate >= 75

if __name__ == "__main__":
    tester = HTMLLearningHubTester()
    tester.run_all_tests()