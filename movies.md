---
title: Movies and TV
layout: default
---
{% for group in site.data.films %}
<h2><span lang="hi">{{ group.lang_hi }}</span> <span class="en">{{ group.lang }}</span></h2>
<div class="films">
{% for film in group.films %}{% include film.htm film=film %}
{% endfor %}</div>
{% endfor %}
