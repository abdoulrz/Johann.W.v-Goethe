"""
Unit tests for the Daily Inspiration app views.
Uses mocking to avoid real API calls during testing.
"""
from django.test import TestCase, Client, override_settings
from django.core.cache import cache
from unittest.mock import patch, MagicMock
import json


class IndexViewTests(TestCase):
    """Tests for the main index page."""
    
    def setUp(self):
        self.client = Client()
    
    def test_index_returns_200(self):
        """Index page should return HTTP 200."""
        response = self.client.get('/')
        self.assertEqual(response.status_code, 200)
    
    def test_index_uses_correct_template(self):
        """Index should use the index.html template."""
        response = self.client.get('/')
        self.assertTemplateUsed(response, 'daily_inspiration/index.html')


class GetMusicViewTests(TestCase):
    """Tests for the /get-music/ endpoint with mocked Deezer API."""
    
    def setUp(self):
        self.client = Client()
        # Clear cache before each test
        cache.clear()
    
    def tearDown(self):
        cache.clear()
    
    @patch('daily_inspiration.views.requests.get')
    def test_get_music_success(self, mock_get):
        """Successful Deezer API response should return track data."""
        # Mock Deezer API response
        mock_response = MagicMock()
        mock_response.json.return_value = {
            'data': [{
                'title': 'Test Track',
                'preview': 'https://example.com/preview.mp3',
                'artist': {'name': 'Test Artist'},
                'album': {'title': 'Test Album', 'cover_medium': 'https://example.com/cover.jpg'},
                'duration': 180
            }]
        }
        mock_get.return_value = mock_response
        
        response = self.client.get('/get-music/')
        data = json.loads(response.content)
        
        self.assertEqual(response.status_code, 200)
        self.assertEqual(data['title'], 'Test Track')
        self.assertEqual(data['artist'], 'Test Artist')
        self.assertIn('preview_url', data)
        self.assertIn('youtube_url', data)
    
    @patch('daily_inspiration.views.requests.get')
    def test_get_music_no_results(self, mock_get):
        """Empty Deezer results should return 404."""
        mock_response = MagicMock()
        mock_response.json.return_value = {'data': []}
        mock_get.return_value = mock_response
        
        response = self.client.get('/get-music/')
        
        self.assertEqual(response.status_code, 404)
    
    @patch('daily_inspiration.views.requests.get')
    def test_get_music_timeout(self, mock_get):
        """Deezer timeout should return 504."""
        import requests
        mock_get.side_effect = requests.Timeout()
        
        response = self.client.get('/get-music/')
        
        self.assertEqual(response.status_code, 504)
    
    @patch('daily_inspiration.views.requests.get')
    def test_get_music_api_error(self, mock_get):
        """Deezer API error should return 500."""
        mock_get.side_effect = Exception('API Error')
        
        response = self.client.get('/get-music/')
        
        self.assertEqual(response.status_code, 500)


class GetQuoteViewTests(TestCase):
    """Tests for the /get-quote/ endpoint with mocked ZenQuotes API."""
    
    def setUp(self):
        self.client = Client()
        cache.clear()
    
    def tearDown(self):
        cache.clear()
    
    @patch('daily_inspiration.views.requests.get')
    def test_get_quote_success(self, mock_get):
        """Successful ZenQuotes response should return quote data."""
        mock_response = MagicMock()
        mock_response.json.return_value = [{
            'q': 'Test quote text',
            'a': 'Test Author'
        }]
        mock_get.return_value = mock_response
        
        response = self.client.get('/get-quote/')
        data = json.loads(response.content)
        
        self.assertEqual(response.status_code, 200)
        self.assertEqual(data['q'], 'Test quote text')
        self.assertEqual(data['a'], 'Test Author')
    
    @patch('daily_inspiration.views.requests.get')
    def test_get_quote_api_error(self, mock_get):
        """ZenQuotes API error should return 500."""
        mock_get.side_effect = Exception('API Error')
        
        response = self.client.get('/get-quote/')
        
        self.assertEqual(response.status_code, 500)


class ProxyImageViewTests(TestCase):
    """Tests for the /proxy-image/ endpoint."""
    
    def setUp(self):
        self.client = Client()
    
    def test_proxy_image_missing_url(self):
        """Missing URL parameter should return 400."""
        response = self.client.get('/proxy-image/')
        
        self.assertEqual(response.status_code, 400)
    
    @patch('daily_inspiration.views.requests.get')
    def test_proxy_image_success(self, mock_get):
        """Successful image proxy should return image content."""
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.content = b'\x89PNG\r\n\x1a\n'  # PNG header bytes
        mock_response.headers = {'Content-Type': 'image/png'}
        mock_get.return_value = mock_response
        
        response = self.client.get('/proxy-image/?url=https://example.com/image.png')
        
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response['Content-Type'], 'image/png')
    
    @patch('daily_inspiration.views.requests.get')
    def test_proxy_image_upstream_error(self, mock_get):
        """Upstream error should return 502."""
        mock_response = MagicMock()
        mock_response.status_code = 404
        mock_response.text = 'Not Found'
        mock_get.return_value = mock_response
        
        response = self.client.get('/proxy-image/?url=https://example.com/notfound.png')
        
        self.assertEqual(response.status_code, 502)
    
    @patch('daily_inspiration.views.requests.get')
    def test_proxy_image_exception(self, mock_get):
        """Exception during proxy should return 500."""
        mock_get.side_effect = Exception('Connection error')
        
        response = self.client.get('/proxy-image/?url=https://example.com/image.png')
        
        self.assertEqual(response.status_code, 500)


@override_settings(RATELIMIT_ENABLE=True)
class RateLimitTests(TestCase):
    """Tests for rate limiting functionality."""
    
    def setUp(self):
        self.client = Client()
        cache.clear()
    
    def tearDown(self):
        cache.clear()
    
    @patch('daily_inspiration.views.requests.get')
    def test_rate_limit_not_exceeded(self, mock_get):
        """Normal request count should succeed."""
        mock_response = MagicMock()
        mock_response.json.return_value = [{'q': 'Test', 'a': 'Author'}]
        mock_get.return_value = mock_response
        
        # First request should succeed
        response = self.client.get('/get-quote/')
        self.assertEqual(response.status_code, 200)
