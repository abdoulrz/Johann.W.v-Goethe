from django.shortcuts import render
from django.http import JsonResponse, HttpResponse
from django.views.decorators.cache import cache_page
from django_ratelimit.decorators import ratelimit
from django_ratelimit.exceptions import Ratelimited
import requests
import random

def index(request):
    return render(request, 'daily_inspiration/index.html')


# Custom handler for rate limit exceeded
def ratelimit_handler(request, exception):
    return JsonResponse({
        'error': 'Too many requests. Please wait a moment and try again.',
        'retry_after': 60
    }, status=429)


@ratelimit(key='ip', rate='30/m', method='GET', block=True)
def get_music(request):
    """
    Gets a random music track from Deezer API with 30-second preview.
    Returns track info + YouTube search link for full listening.
    """
    from django.core.cache import cache
    from urllib.parse import quote_plus
    
    # Curated list of artists for contemplative music
    # Curated list of artists for contemplative music (Global & Quality)
    # Can be filtered by region via query parameter
    default_artists = [
        # Western/Neoclassical
        'Nils Frahm', 'Gibran Alcocer', 'Ólafur Arnalds', 'Max Richter',
        'Ludovico Einaudi', 'Hania Rani', 'Fabrizio Paterlini', 'Goldmund',
        'Erik Satie', 'Debussy', 'Chopin',
        
        # African (Kora, Desert Blues)
        'Toumani Diabaté', 'Ballaké Sissoko', 'Ali Farka Touré', 'Sona Jobarteh',
        
        # Asian (Piano, Sitar, Pipa, Guqin)
        'Ryuichi Sakamoto', 'Joe Hisaishi', 'Yiruma', 'Ravi Shankar', 
        'Anoushka Shankar', 'Wu Man', 'Liu Fang',
        
        # Middle Eastern (Oud, Qanun)
        'Anouar Brahem', 'Le Trio Joubran', 'Munir Bashir', 'Mercan Dede',
        
        # Latin American (Charango, Guitar)
        'Gustavo Santaolalla', 'Egberto Gismonti',
        
        # Nordic/Ambient
        'Sigur Rós', 'Brian Eno'
    ]
    
    # Check if region-specific artists are requested
    artists_param = request.GET.get('artists', '')
    if artists_param:
        artists = [artist.strip() for artist in artists_param.split(',')]
    else:
        artists = default_artists
    
    try:
        # Pick a random artist to search
        query = random.choice(artists)
        cache_key = f'deezer_search_{query.replace(" ", "_").lower()}'
        
        # Try to get cached results for this artist
        results = cache.get(cache_key)
        
        if results is None:
            # Cache miss - query Deezer API
            deezer_url = f'https://api.deezer.com/search?q={quote_plus(query)}&limit=15'
            response = requests.get(deezer_url, timeout=5)
            data = response.json()
            
            if data.get('data'):
                # Filter to tracks that have a preview URL
                results = [track for track in data['data'] if track.get('preview')]
                if results:
                    # Cache results for 30 minutes
                    cache.set(cache_key, results, 1800)
        
        if results:
            track = random.choice(results)
            
            # Build YouTube search URL for full listening
            youtube_query = f"{track['title']} {track['artist']['name']}"
            youtube_url = f"https://www.youtube.com/results?search_query={quote_plus(youtube_query)}"
            
            return JsonResponse({
                'title': track['title'],
                'artist': track['artist']['name'],
                'album': track.get('album', {}).get('title', ''),
                'album_art': track.get('album', {}).get('cover_medium', ''),
                'preview_url': track['preview'],  # 30-second MP3
                'youtube_url': youtube_url,
                'duration': track.get('duration', 30),
            })
        else:
            return JsonResponse({'error': 'No tracks found'}, status=404)
    except requests.Timeout:
        return JsonResponse({'error': 'Deezer API timeout'}, status=504)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@ratelimit(key='ip', rate='30/m', method='GET', block=True)
def get_quote(request):
    """
    Gets a random quote from ZenQuotes API.
    """
    try:
        url = 'https://zenquotes.io/api/random'
        response = requests.get(url)
        data = response.json()
        # ZenQuotes returns a list with one object
        return JsonResponse(data[0], safe=False)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@ratelimit(key='ip', rate='60/m', method='GET', block=True)
def proxy_image(request):
    url = request.GET.get('url')
    if not url:
        return HttpResponse("Missing URL", status=400)
    
    try:
        # Generic User-Agent often works best
        headers = {
            'User-Agent': 'Mozilla/5.0'
        }
        # verify=False prevents SSL cert issues in dev environments
        response = requests.get(url, headers=headers, stream=True, verify=False)
        
        # Check if upstream failed
        if response.status_code != 200:
            return HttpResponse(f"Upstream Error: {response.status_code} - {response.text[:200]}", status=502)

        return HttpResponse(response.content, content_type=response.headers.get('Content-Type'))
    except Exception as e:
        return HttpResponse(str(e), status=500)
