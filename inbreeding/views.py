from django.http import HttpRequest, HttpResponse
from django.shortcuts import render


# Create your views here.
def tree(request: HttpRequest) -> HttpResponse:
    return render(request, "inbreeding/tree.html")
