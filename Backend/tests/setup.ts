process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'integration_test_secret_key_for_vitest_only_32chars';
process.env.UPLOAD_DIR = 'uploads_test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/ts_power_tools_test_suite';
