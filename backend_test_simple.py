#!/usr/bin/env python3
"""
Simplified Backend API Testing for HTML Learning Hub using curl commands
"""

import subprocess
import json
import time
import uuid

BASE_URL = "https://webdev-learning-hub.preview.emergentagent.com/api"

class SimpleAPITester:
    def __init__(self):
        self.base_url = BASE_URL
        self.admin_token = None
        self.user_token = None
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
    
    def curl_request(self, method, endpoint, data=None, headers=None):
        """Make curl request"""
        url = f"{self.base_url}{endpoint}"
        cmd = ["curl", "-s", "-X", method, url]
        
        if headers:
            for key, value in headers.items():
                cmd.extend(["-H", f"{key}: {value}"])
        
        if data:
            cmd.extend(["-H", "Content-Type: application/json"])
            cmd.extend(["-d", json.dumps(data)])
        
        cmd.extend(["-m", "10"])  # 10 second timeout
        
        try:
            result = subprocess.run(cmd, capture_output=True, text=True, timeout=15)
            if result.returncode == 0 and result.stdout:
                return json.loads(result.stdout)
            else:
                print(f"Curl error: {result.stderr}")
                return None
        except (subprocess.TimeoutExpired, json.JSONDecodeError, Exception) as e:
            print(f"Request failed: {e}")
            return None
    
    def test_api_root(self):
        """Test API root endpoint"""
        print("\n=== Testing API Root Endpoint ===")
        
        response = self.curl_request("GET", "/")
        if response and response.get("message") == "HTML Learning Hub API":
            self.log_result("API Root", True, "API is accessible")
            return True
        else:
            self.log_result("API Root", False, f"Unexpected response: {response}")
            return False
    
    def test_admin_login(self):
        """Test admin login"""
        print("\n=== Testing Admin Login ===")
        
        login_data = {
            "username": "Bekzod",
            "password": "259148637"
        }
        
        response = self.curl_request("POST", "/auth/login", login_data)
        
        if response and response.get("success") and "token" in response:
            self.admin_token = response["token"]
            if response["user"]["role"] == "admin":
                self.log_result("Admin Login", True, "Admin login successful with admin role")
                return True
            else:
                self.log_result("Admin Login", False, f"User role is not admin: {response['user']['role']}")
        else:
            self.log_result("Admin Login", False, f"Login failed: {response}")
        
        return False
    
    def test_user_registration(self):
        """Test user registration"""
        print("\n=== Testing User Registration ===")
        
        timestamp = int(time.time())
        user_data = {
            "username": f"testuser_{timestamp}",
            "email": f"test_{timestamp}@example.com",
            "password": "SecurePassword123!"
        }
        
        response = self.curl_request("POST", "/auth/register", user_data)
        
        if response and response.get("success") and "token" in response:
            self.user_token = response["token"]
            if "password" not in response["user"]:
                self.log_result("User Registration", True, f"User {user_data['username']} created with JWT token")
                return True
            else:
                self.log_result("User Registration", False, "Password exposed in response")
        else:
            self.log_result("User Registration", False, f"Registration failed: {response}")
        
        return False
    
    def test_invalid_login(self):
        """Test invalid login"""
        print("\n=== Testing Invalid Login ===")
        
        login_data = {
            "username": "nonexistent",
            "password": "wrongpassword"
        }
        
        response = self.curl_request("POST", "/auth/login", login_data)
        
        if response and not response.get("success") and "Invalid credentials" in response.get("message", ""):
            self.log_result("Invalid Login", True, "Correctly rejected invalid credentials")
            return True
        else:
            self.log_result("Invalid Login", False, f"Unexpected response: {response}")
        
        return False
    
    def test_get_lessons(self):
        """Test getting lessons"""
        print("\n=== Testing Get Lessons ===")
        
        response = self.curl_request("GET", "/lessons")
        
        if response and response.get("success") and "lessons" in response:
            lessons = response["lessons"]
            self.log_result("Get Lessons", True, f"Retrieved {len(lessons)} lessons")
            return True
        else:
            self.log_result("Get Lessons", False, f"Failed to get lessons: {response}")
        
        return False
    
    def test_create_lesson(self):
        """Test creating lesson (admin only)"""
        print("\n=== Testing Create Lesson (Admin) ===")
        
        if not self.admin_token:
            self.log_result("Create Lesson", False, "No admin token available")
            return False
        
        lesson_data = {
            "title": "Test HTML Lesson",
            "content": "This is a test lesson about HTML basics.",
            "description": "Learn the fundamentals of HTML",
            "order": 999,
            "difficulty": "beginner",
            "htmlExample": "<h1>Hello World</h1>"
        }
        
        headers = {"Authorization": f"Bearer {self.admin_token}"}
        response = self.curl_request("POST", "/lessons", lesson_data, headers)
        
        if response and response.get("success") and "lesson" in response:
            self.test_lesson_id = response["lesson"]["id"]
            self.log_result("Create Lesson", True, f"Lesson created with ID: {self.test_lesson_id}")
            return True
        else:
            self.log_result("Create Lesson", False, f"Failed to create lesson: {response}")
        
        return False
    
    def test_unauthorized_lesson_creation(self):
        """Test creating lesson without admin token"""
        print("\n=== Testing Unauthorized Lesson Creation ===")
        
        lesson_data = {
            "title": "Unauthorized Lesson",
            "content": "This should fail",
            "order": 1000
        }
        
        response = self.curl_request("POST", "/lessons", lesson_data)
        
        if response and not response.get("success") and "Unauthorized" in response.get("message", ""):
            self.log_result("Unauthorized Lesson Creation", True, "Correctly rejected unauthorized request")
            return True
        else:
            self.log_result("Unauthorized Lesson Creation", False, f"Unexpected response: {response}")
        
        return False
    
    def test_get_specific_lesson(self):
        """Test getting specific lesson"""
        print("\n=== Testing Get Specific Lesson ===")
        
        if not self.test_lesson_id:
            self.log_result("Get Specific Lesson", False, "No test lesson ID available")
            return False
        
        response = self.curl_request("GET", f"/lessons/{self.test_lesson_id}")
        
        if response and response.get("success") and "lesson" in response:
            lesson = response["lesson"]
            if lesson["id"] == self.test_lesson_id:
                self.log_result("Get Specific Lesson", True, f"Retrieved lesson: {lesson['title']}")
                return True
            else:
                self.log_result("Get Specific Lesson", False, "Lesson ID mismatch")
        else:
            self.log_result("Get Specific Lesson", False, f"Failed to get lesson: {response}")
        
        return False
    
    def test_user_progress(self):
        """Test user progress endpoints"""
        print("\n=== Testing User Progress ===")
        
        if not self.user_token:
            self.log_result("User Progress", False, "No user token available")
            return False
        
        headers = {"Authorization": f"Bearer {self.user_token}"}
        
        # Get progress
        response = self.curl_request("GET", "/progress", headers=headers)
        
        if response and response.get("success") and "progress" in response:
            progress = response["progress"]
            expected_fields = ["completedLessons", "currentLesson", "totalScore"]
            if all(field in progress for field in expected_fields):
                self.log_result("Get User Progress", True, f"Progress retrieved: {progress}")
                
                # Update progress if we have a lesson
                if self.test_lesson_id:
                    progress_data = {
                        "lessonId": self.test_lesson_id,
                        "score": 25,
                        "nextLesson": 2
                    }
                    
                    update_response = self.curl_request("POST", "/progress", progress_data, headers)
                    
                    if update_response and update_response.get("success"):
                        self.log_result("Update User Progress", True, "Progress updated successfully")
                        return True
                    else:
                        self.log_result("Update User Progress", False, f"Failed to update progress: {update_response}")
                else:
                    return True
            else:
                self.log_result("User Progress", False, f"Missing progress fields: {progress}")
        else:
            self.log_result("User Progress", False, f"Failed to get progress: {response}")
        
        return False
    
    def test_html_compiler(self):
        """Test HTML compiler"""
        print("\n=== Testing HTML Compiler ===")
        
        html_data = {
            "html": "<h1>Hello World</h1><p>This is a test HTML code.</p>"
        }
        
        response = self.curl_request("POST", "/execute-html", html_data)
        
        if response and response.get("success") and "html" in response:
            if response["html"] == html_data["html"]:
                self.log_result("HTML Compiler", True, "HTML code processed successfully")
                return True
            else:
                self.log_result("HTML Compiler", False, "HTML code modified unexpectedly")
        else:
            self.log_result("HTML Compiler", False, f"Failed to process HTML: {response}")
        
        return False
    
    def test_admin_users(self):
        """Test admin users endpoint"""
        print("\n=== Testing Admin Users Endpoint ===")
        
        if not self.admin_token:
            self.log_result("Admin Users", False, "No admin token available")
            return False
        
        headers = {"Authorization": f"Bearer {self.admin_token}"}
        response = self.curl_request("GET", "/admin/users", headers)
        
        if response and response.get("success") and "users" in response:
            users = response["users"]
            password_exposed = any("password" in user for user in users)
            if not password_exposed and len(users) > 0:
                self.log_result("Admin Users", True, f"Retrieved {len(users)} users without passwords")
                return True
            elif password_exposed:
                self.log_result("Admin Users", False, "Passwords exposed in user data")
            else:
                self.log_result("Admin Users", True, "No users found (empty database)")
                return True
        else:
            self.log_result("Admin Users", False, f"Failed to get users: {response}")
        
        return False
    
    def test_unauthorized_admin_access(self):
        """Test admin endpoint with regular user token"""
        print("\n=== Testing Unauthorized Admin Access ===")
        
        if not self.user_token:
            self.log_result("Unauthorized Admin Access", False, "No user token available")
            return False
        
        headers = {"Authorization": f"Bearer {self.user_token}"}
        response = self.curl_request("GET", "/admin/users", headers)
        
        if response and not response.get("success") and "Unauthorized" in response.get("message", ""):
            self.log_result("Unauthorized Admin Access", True, "Correctly rejected non-admin user")
            return True
        else:
            self.log_result("Unauthorized Admin Access", False, f"Unexpected response: {response}")
        
        return False
    
    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting Comprehensive Backend API Testing for HTML Learning Hub")
        print(f"Base URL: {self.base_url}")
        print("=" * 80)
        
        # Test sequence
        tests = [
            self.test_api_root,
            self.test_admin_login,
            self.test_user_registration,
            self.test_invalid_login,
            self.test_get_lessons,
            self.test_unauthorized_lesson_creation,
            self.test_create_lesson,
            self.test_get_specific_lesson,
            self.test_user_progress,
            self.test_html_compiler,
            self.test_unauthorized_admin_access,
            self.test_admin_users
        ]
        
        for test in tests:
            try:
                test()
                time.sleep(0.5)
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
    tester = SimpleAPITester()
    tester.run_all_tests()