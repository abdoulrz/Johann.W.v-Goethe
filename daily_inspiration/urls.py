from django.urls import path
from . import views

urlpatterns = [
    path('', views.index, name='index'),
    path('get-music/', views.get_music, name='get_music'),
    path('get-quote/', views.get_quote, name='get_quote'),
    path('proxy-image/', views.proxy_image, name='proxy_image'),
]
