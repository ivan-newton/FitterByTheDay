import requests
import sys
import json
from datetime import datetime

class NeonPulseFitnessAPITester:
    def __init__(self, base_url="https://muscle-mentor-120.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {name}")
        if details:
            print(f"    Details: {details}")

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, params=params)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if success and response.content:
                try:
                    response_data = response.json()
                    details += f", Response: {json.dumps(response_data, indent=2)[:200]}..."
                    self.log_test(name, success, details)
                    return success, response_data
                except:
                    pass
            
            if not success:
                details += f", Expected: {expected_status}"
                if response.content:
                    try:
                        error_data = response.json()
                        details += f", Error: {error_data}"
                    except:
                        details += f", Raw response: {response.text[:200]}"
            
            self.log_test(name, success, details)
            return success, response.json() if success and response.content else {}

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_auth_register(self):
        """Test user registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        user_data = {
            "email": f"test{timestamp}@fitness.com",
            "username": f"testuser{timestamp}",
            "password": "TestPass123!"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=user_data
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            self.user_id = response['user']['id']
            return True, user_data
        return False, user_data

    def test_auth_login(self, user_data):
        """Test user login"""
        login_data = {
            "email": user_data["email"],
            "password": user_data["password"]
        }
        
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            return True
        return False

    def test_auth_me(self):
        """Test get current user"""
        success, response = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200
        )
        return success

    def test_get_body_parts(self):
        """Test get body parts"""
        success, response = self.run_test(
            "Get Body Parts",
            "GET",
            "exercises/body-parts",
            200
        )
        return success and 'bodyParts' in response

    def test_get_exercises_by_body_part(self):
        """Test get exercises by body part"""
        success, response = self.run_test(
            "Get Exercises by Body Part",
            "GET",
            "exercises/body-part/chest",
            200
        )
        return success and 'exercises' in response

    def test_generate_workout(self):
        """Test workout generation"""
        workout_data = {
            "body_part": "chest",
            "intensity": "medium",
            "duration": 45
        }
        
        success, response = self.run_test(
            "Generate Workout",
            "POST",
            "workouts/generate",
            200,
            data=workout_data
        )
        
        if success and 'exercises' in response:
            self.workout_plan = response
            return True
        return False

    def test_swap_exercise(self):
        """Test exercise swap"""
        if not hasattr(self, 'workout_plan') or not self.workout_plan.get('exercises'):
            return False
            
        exercise_id = self.workout_plan['exercises'][0]['exercise']['id']
        
        success, response = self.run_test(
            "Swap Exercise",
            "POST",
            "workouts/swap-exercise",
            200,
            params={
                "body_part": "chest",
                "exercise_id": exercise_id
            }
        )
        return success and 'exercise' in response

    def test_save_workout_history(self):
        """Test saving workout to history"""
        if not hasattr(self, 'workout_plan'):
            return False
            
        success, response = self.run_test(
            "Save Workout History",
            "POST",
            "history",
            200,
            data=self.workout_plan
        )
        
        if success and 'id' in response:
            self.workout_history_id = response['id']
            return True
        return False

    def test_get_workout_history(self):
        """Test get workout history"""
        success, response = self.run_test(
            "Get Workout History",
            "GET",
            "history",
            200
        )
        return success and isinstance(response, list)

    def test_update_workout_rating(self):
        """Test updating workout rating"""
        if not hasattr(self, 'workout_history_id'):
            return False
            
        rating_data = {
            "workout_id": self.workout_history_id,
            "rating": 5
        }
        
        success, response = self.run_test(
            "Update Workout Rating",
            "PATCH",
            f"history/{self.workout_history_id}/rating",
            200,
            data=rating_data
        )
        return success

    def test_add_favorite_exercise(self):
        """Test adding exercise to favorites"""
        if not hasattr(self, 'workout_plan') or not self.workout_plan.get('exercises'):
            return False
            
        exercise = self.workout_plan['exercises'][0]['exercise']
        
        success, response = self.run_test(
            "Add Favorite Exercise",
            "POST",
            "favorites/exercises",
            200,
            data=exercise
        )
        
        if success and 'id' in response:
            self.favorite_exercise_id = exercise['id']
            return True
        return False

    def test_get_favorite_exercises(self):
        """Test get favorite exercises"""
        success, response = self.run_test(
            "Get Favorite Exercises",
            "GET",
            "favorites/exercises",
            200
        )
        return success and isinstance(response, list)

    def test_add_favorite_plan(self):
        """Test adding workout plan to favorites"""
        if not hasattr(self, 'workout_plan'):
            return False
            
        success, response = self.run_test(
            "Add Favorite Plan",
            "POST",
            "favorites/plans",
            200,
            data=self.workout_plan
        )
        
        if success and 'id' in response:
            self.favorite_plan_id = self.workout_plan['id']
            return True
        return False

    def test_get_favorite_plans(self):
        """Test get favorite plans"""
        success, response = self.run_test(
            "Get Favorite Plans",
            "GET",
            "favorites/plans",
            200
        )
        return success and isinstance(response, list)

    def test_remove_favorite_exercise(self):
        """Test removing favorite exercise"""
        if not hasattr(self, 'favorite_exercise_id'):
            return False
            
        success, response = self.run_test(
            "Remove Favorite Exercise",
            "DELETE",
            f"favorites/exercises/{self.favorite_exercise_id}",
            200
        )
        return success

    def test_remove_favorite_plan(self):
        """Test removing favorite plan"""
        if not hasattr(self, 'favorite_plan_id'):
            return False
            
        success, response = self.run_test(
            "Remove Favorite Plan",
            "DELETE",
            f"favorites/plans/{self.favorite_plan_id}",
            200
        )
        return success

    def run_all_tests(self):
        """Run comprehensive API test suite"""
        print("🏋️ Starting NeonPulse Fitness API Tests...")
        print(f"🔗 Testing endpoint: {self.api_url}")
        print("=" * 60)

        # Authentication Tests
        print("\n🔐 AUTHENTICATION TESTS")
        reg_success, user_data = self.test_auth_register()
        if not reg_success:
            print("❌ Registration failed - stopping tests")
            return False

        login_success = self.test_auth_login(user_data)
        if not login_success:
            print("❌ Login failed - stopping tests")
            return False

        self.test_auth_me()

        # Exercise Tests
        print("\n💪 EXERCISE TESTS")
        self.test_get_body_parts()
        self.test_get_exercises_by_body_part()

        # Workout Tests
        print("\n🏃 WORKOUT TESTS")
        workout_success = self.test_generate_workout()
        if workout_success:
            self.test_swap_exercise()

        # History Tests
        print("\n📊 HISTORY TESTS")
        if workout_success:
            history_success = self.test_save_workout_history()
            self.test_get_workout_history()
            if history_success:
                self.test_update_workout_rating()

        # Favorites Tests
        print("\n⭐ FAVORITES TESTS")
        if workout_success:
            exercise_fav_success = self.test_add_favorite_exercise()
            self.test_get_favorite_exercises()
            
            plan_fav_success = self.test_add_favorite_plan()
            self.test_get_favorite_plans()
            
            # Cleanup favorites
            if exercise_fav_success:
                self.test_remove_favorite_exercise()
            if plan_fav_success:
                self.test_remove_favorite_plan()

        # Print Results
        print("\n" + "=" * 60)
        print(f"📊 FINAL RESULTS: {self.tests_passed}/{self.tests_run} tests passed")
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"📈 Success Rate: {success_rate:.1f}%")
        
        return self.tests_passed == self.tests_run

def main():
    tester = NeonPulseFitnessAPITester()
    success = tester.run_all_tests()
    
    # Save detailed results
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump({
            'summary': {
                'total_tests': tester.tests_run,
                'passed_tests': tester.tests_passed,
                'success_rate': (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0,
                'timestamp': datetime.now().isoformat()
            },
            'detailed_results': tester.test_results
        }, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())