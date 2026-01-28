from django.shortcuts import render
from django.http import JsonResponse, HttpResponse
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
    # Curated list of artists for contemplative music
    artists = [
        'Nils Frahm',
        'Gibran Alcocer',
        'Klaudyna Zolnierek',
        'Ólafur Arnalds',
        'Max Richter',
        'Ludovico Einaudi',
        'Yann Tiersen',
        'Joep Beving',
        'Hania Rani',
        'Fabrizio Paterlini',
        'Goldmund',
        'Dustin O\'Halloran',
        'Debussy piano',
        'Chopin nocturne',
        'Erik Satie',
    ]
    
    try:
        from youtube_search import YoutubeSearch
        
        # Pick a random artist to search
        query = random.choice(artists)
        results = YoutubeSearch(query, max_results=10).to_dict()
        
        if results:
            video = random.choice(results)
            return JsonResponse({
                'video_id': video['id'],
                'title': video['title'],
                'channel': video['channel'],
                'duration': video['duration'],
                'thumbnail': video['thumbnails'][0] if video.get('thumbnails') else None
            })
        else:
            return JsonResponse({'error': 'No videos found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@ratelimit(key='ip', rate='30/m', method='GET', block=True)
def get_quote(request):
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
